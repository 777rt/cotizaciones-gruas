/**
 * ===============================================================================
 * 📄 Archivo: maintenance.service.ts
 * 📍 Ubicación: backend/src/modules/maintenance/maintenance.service.ts
 * 🧩 Módulo: MaintenanceModule
 *
 * 📝 Descripción:
 * Este servicio encapsula la lógica crítica para el mantenimiento del sistema.
 * Sus responsabilidades incluyen:
 * 1. Gestión de Backups: Listado y, crucialmente, la restauración de la base de datos.
 * 2. Diagnóstico: Ejecución de chequeos de salud (conectividad BD, espacio en disco, permisos).
 * 3. Modo Mantenimiento: Control del flag global que pone el sistema en mantenimiento.
 *
 * ⚠️ Crítico:
 * Este archivo maneja operaciones sensibles (ejecución de comandos del sistema, manipulación de DB).
 * Contiene múltiples capas de validación de seguridad para prevenir inyecciones y path traversal.
 * ===============================================================================
 */

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { SystemConfig } from '../system-config/entities/system-config.entity';
import { Backup } from '../system-config/entities/backup.entity';
import * as os from 'os';
import * as fs from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

// Convierte la función exec basada en callbacks a una basada en Promesas para usar async/await
const execAsync = promisify(exec);

@Injectable()
export class MaintenanceService {
    constructor(
        @InjectRepository(SystemConfig)
        private configRepo: Repository<SystemConfig>, // Repositorio para configuraciones (ej. modo mantenimiento)
        @InjectRepository(Backup)
        private backupRepo: Repository<Backup>,       // Repositorio para metadatos de backups
        private dataSource: DataSource                // Conexión directa a BD para diagnósticos de bajo nivel
    ) { }

    /**
     * Lista todos los backups registrados en la base de datos.
     * @returns {Promise<Backup[]>} Lista de backups ordenados por fecha de creación descendente.
     */
    async listBackups() {
        return this.backupRepo.find({ order: { createdAt: 'DESC' } });
    }

    /**
     * Endpoint placeholder para crear backups.
     * Actualmente redirige al endpoint específico del módulo de system-config.
     */
    async createBackup() {
        throw new BadRequestException('Please use /api/v1/system-config/backup/create endpoint');
    }

    /**
     * 🔥 CORE LÓGICO: Restauración de Base de Datos
     * Restaura la base de datos completa a partir de un archivo de backup SQL.
     * 
     * 🛡️ Capas de Seguridad Implementadas:
     * 1. Validación de Existencia: Verifica que el registro DB y el archivo físico existan.
     * 2. Path Traversal Protection: Asegura que el archivo esté dentro del directorio permitido.
     * 3. Input Sanitization: Limpia las credenciales de BD de caracteres peligrosos.
     * 4. Secure Spawn: Usa `spawn` en lugar de `exec` para evitar inyección de comandos shell.
     * 5. Stream Piping: Pasa el contenido del archivo directo al stdin de mysql, evitando cargar GBs en RAM.
     * 
     * @param {string} id - UUID del backup a restaurar.
     * @returns {Promise<{success: boolean, message: string}>} Resultado de la operación.
     */
    async restoreBackup(id: string) {
        try {
            // 1. Buscar metadatos del backup en la base de datos
            const backup = await this.backupRepo.findOne({ where: { id } });

            if (!backup) {
                throw new NotFoundException('Backup no encontrado en base de datos');
            }

            // 2. Verificar físicamente que el archivo existe en el disco
            if (!fs.existsSync(backup.filepath)) {
                throw new NotFoundException('Archivo de backup no encontrado en el sistema de archivos');
            }

            // 🔒 SEGURIDAD: Protección contra Path Traversal
            // Resolvemos la ruta absoluta y verificamos que comience con la carpeta de backups esperada.
            const path = require('path');
            const resolvedPath = path.resolve(backup.filepath);
            const backupDir = path.resolve(process.cwd(), 'backups'); // Directorio base permitido

            if (!resolvedPath.startsWith(backupDir)) {
                // Si la ruta resuelta apunta fuera de /backups, es un intento de ataque.
                throw new BadRequestException('Security Alert: Path traversal detectado en archivo de backup');
            }

            // 3. Preparar credenciales de conexión a la BD
            // Se usan valores por defecto o variables de entorno.
            const dbHost = process.env.DB_HOST || 'localhost';
            const dbPort = process.env.DB_PORT || '3306';
            const dbUser = process.env.DB_USERNAME || 'root';
            const dbPassword = process.env.DB_PASSWORD || '';
            const dbName = process.env.DB_DATABASE || 'cotizaciones_gruas';

            // 🔒 SEGURIDAD: Función de sanitización para argumentos de línea de comandos
            // Elimina caracteres que podrían interpretarse como separadores de comandos shell.
            const sanitizeInput = (input: string): string => {
                return input.replace(/[;&|`$(){}[\]<>'"\\]/g, ''); // Regex de caracteres prohibidos
            };

            const safeDbHost = sanitizeInput(dbHost);
            const safeDbPort = sanitizeInput(dbPort);
            const safeDbUser = sanitizeInput(dbUser);
            const safeDbName = sanitizeInput(dbName);

            // Verificación final de integridad de credenciales
            if (!safeDbHost || !safeDbPort || !safeDbUser || !safeDbName) {
                throw new BadRequestException('Credenciales de base de datos inválidas o inseguras');
            }

            // 4. Localizar el ejecutable 'mysql'
            // Itera sobre rutas comunes en Windows para encontrar el cliente MySQL
            const possiblePaths = [
                'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe',
                'C:\\Program Files\\MySQL\\MySQL Server 5.7\\bin\\mysql.exe',
                'C:\\Program Files (x86)\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe',
                'C:\\Program Files (x86)\\MySQL\\MySQL Server 5.7\\bin\\mysql.exe',
                'C:\\xampp\\mysql\\bin\\mysql.exe',
                'C:\\wamp64\\bin\\mysql\\mysql8.0.27\\bin\\mysql.exe',
                'mysql' // Último recurso: intentar usar el comando global del PATH
            ];

            let mysqlPath = 'mysql';
            for (const testPath of possiblePaths) {
                try {
                    // Si la ruta es absoluta y el archivo existe, la usamos.
                    if (testPath !== 'mysql' && fs.existsSync(testPath)) {
                        mysqlPath = testPath;
                        break;
                    }
                } catch (e) { continue; }
            }

            // 🔒 SEGURIDAD: Ejecución del proceso
            // Usamos 'spawn' que ejecuta el archivo directamente, sin pasar por una shell (cmd.exe/bash).
            // Esto mitiga drásticamente el riesgo de inyección de comandos.
            const { spawn } = require('child_process');

            // Argumentos para el cliente mysql
            const args = [
                '-h', safeDbHost,
                '-P', safeDbPort,
                '-u', safeDbUser,
                safeDbName // La base de datos destino
            ];

            // Pasamos la contraseña seguramente mediante variable de entorno del proceso hijo,
            // evitando que aparezca en la lista de argumentos de procesos del sistema.
            if (dbPassword) {
                process.env.MYSQL_PWD = dbPassword;
            }

            // Iniciar el proceso mysql
            const mysql = spawn(mysqlPath, args);

            // Crear stream de lectura del archivo SQL de backup
            const inputStream = fs.createReadStream(backup.filepath);

            // 🚀 PIPING: Conectar la salida del archivo a la entrada del proceso mysql
            // Esto permite procesar archivos gigantes sin cargarlos en memoria.
            inputStream.pipe(mysql.stdin);

            // Capturar errores del stderr de mysql
            let errorOutput = '';
            mysql.stderr.on('data', (data) => {
                errorOutput += data.toString();
            });

            // Esperar a que el proceso termine (Promisificación del evento 'close')
            await new Promise((resolve, reject) => {
                mysql.on('close', (code) => {
                    // Limpieza: borrar la password del entorno del proceso actual por si acaso
                    delete process.env.MYSQL_PWD;

                    if (code !== 0) {
                        // Si el código de salida no es 0, hubo un error
                        reject(new Error(`mysql exited with code ${code}. Error: ${errorOutput}`));
                    } else {
                        resolve(null); // Éxito
                    }
                });

                mysql.on('error', (err) => {
                    delete process.env.MYSQL_PWD;
                    reject(err);
                });
            });

            return {
                success: true,
                message: `Base de datos restaurada exitosamente desde ${backup.filename}. El sistema se ha recuperado al estado de la copia de seguridad.`
            };
        } catch (error) {
            console.error('Error crítico restaurando backup:', error);
            // 🔒 SEGURIDAD: En producción, no devolver el error crudo al cliente para no exponer rutas internas
            throw new BadRequestException('Error al restaurar backup. Verifique que el archivo es válido y la base de datos está accesible.');
        }
    }

    /**
     * Obtiene el estado general del sistema y si está en modo mantenimiento.
     * Lee la configuración desde la base de datos.
     * 
     * @returns {Promise<{version: string, lastUpdate: Date, maintenanceMode: boolean}>}
     */
    async getSystemStatus() {
        // Consultar configuración de mantenimiento
        const maintenanceConfig = await this.configRepo.findOne({ where: { key: 'system.maintenance_mode' } });
        // Interpretar el valor string 'true' como booleano
        const isMaintenance = maintenanceConfig ? maintenanceConfig.value === 'true' : false;

        return {
            version: '1.2.0', // Versión hardcodeada del sistema (debería venir de package.json idealmente)
            lastUpdate: new Date(Date.now() - 86400000 * 15), // Simulación de última actualización
            maintenanceMode: isMaintenance
        };
    }

    /**
     * Activa o desactiva el modo mantenimiento global.
     * Cuando está activo, el frontend debería mostrar una pantalla de bloqueo.
     * 
     * @param {boolean} enabled - true para activar, false para desactivar.
     */
    async setMaintenanceMode(enabled: boolean) {
        // Busca la config existente o crea una nueva instancia
        let config = await this.configRepo.findOne({ where: { key: 'system.maintenance_mode' } });
        if (!config) {
            config = this.configRepo.create({ key: 'system.maintenance_mode', category: 'system' });
        }

        // Actualizar valor
        config.value = enabled ? 'true' : 'false';
        await this.configRepo.save(config);

        return { success: true, mode: enabled ? 'Maintenance' : 'Live' };
    }

    /**
     * 🔍 RUTINA DE DIAGNÓSTICO
     * Ejecuta una serie de pruebas en tiempo real para verificar la salud del servidor.
     * 
     * Pruebas Realizadas:
     * 1. Conexión SQL: Intenta ejecutar queries simples.
     * 2. Tamaño DB: Consulta metadatos del esquema.
     * 3. Memoria: Analiza RAM total y libre del SO.
     * 4. Disco: Intenta escribir y borrar un archivo temporal para verificar permisos de escritura.
     * 5. Configuración: Verifica que existan claves críticas en la tabla de config.
     * 6. Uptime: Tiempo de actividad del proceso/SO.
     * 
     * @returns {Promise<Array<{name: string, status: string, message: string}>>} Resultado de cada prueba.
     */
    async runDiagnostics() {
        const checks = [];

        // 1. PRUEBA DE CONEXIÓN A BASE DE DATOS
        try {
            // query('SELECT 1') es el estándar para heartbeat (latido) SQL
            await this.dataSource.query('SELECT 1');
            const dbInfo = await this.dataSource.query('SELECT VERSION() as version');
            checks.push({
                name: 'Conexión a Base de Datos',
                status: 'ok',
                message: `Conectado - MySQL ${dbInfo[0]?.version || 'N/A'}`
            });
        } catch (e) {
            checks.push({
                name: 'Conexión a Base de Datos',
                status: 'error',
                message: `Error: ${e.message}`
            });
        }

        // 2. PRUEBA DE TAMAÑO DE BD
        try {
            // Consulta a information_schema para calcular peso total de data + indices
            const sizeResult = await this.dataSource.query(`
                SELECT 
                    ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS size_mb
                FROM information_schema.tables 
                WHERE table_schema = DATABASE()
            `);
            const sizeMB = sizeResult[0]?.size_mb || 0;
            checks.push({
                name: 'Tamaño de Base de Datos',
                status: 'ok',
                message: `${sizeMB} MB`
            });
        } catch (e) {
            checks.push({
                name: 'Tamaño de Base de Datos',
                status: 'warning',
                message: 'No se pudo obtener'
            });
        }

        // 3. PRUEBA DE MEMORIA DEL SISTEMA
        // Convierte bytes a GB para legibilidad
        const totalMemGB = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
        const freeMemGB = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
        // Calcula porcentaje de uso
        const usedPercent = ((1 - os.freemem() / os.totalmem()) * 100).toFixed(1);

        checks.push({
            name: 'Memoria del Sistema',
            // Alerta si el uso supera 90%
            status: parseFloat(usedPercent) > 90 ? 'warning' : 'ok',
            message: `${usedPercent}% usado (${freeMemGB}GB / ${totalMemGB}GB libre)`
        });

        // 4. PRUEBA DE PERMISOS DE ESCRITURA
        try {
            const fs = require('fs');
            const testFile = './test_write_permission.tmp';
            // Intenta escribir un archivo
            fs.writeFileSync(testFile, 'test');
            // Si tiene éxito, intenta borrarlo para no dejar basura
            fs.unlinkSync(testFile);
            checks.push({
                name: 'Permisos de Escritura',
                status: 'ok',
                message: 'Permisos correctos'
            });
        } catch (e) {
            checks.push({
                name: 'Permisos de Escritura',
                status: 'error',
                message: 'Sin permisos de escritura (Critical)'
            });
        }

        // 5. PRUEBA DE INTEGRIDAD DE CONFIGURACIÓN
        // Verifica que estas claves existan en DB. Si no, el sistema podría comportarse erráticamente.
        const criticalKeys = [
            'general.locale.timezone',
            'general.country.default',
            'system.maintenance_mode'
        ];

        for (const key of criticalKeys) {
            try {
                const exists = await this.configRepo.findOne({ where: { key } });
                if (exists) {
                    checks.push({
                        name: `Config: ${key}`,
                        status: 'ok',
                        message: `Valor: ${exists.value || 'definido'}`
                    });
                } else {
                    checks.push({
                        name: `Config: ${key}`,
                        status: 'warning',
                        message: 'No configurado (usando defaults)'
                    });
                }
            } catch (e) {
                checks.push({
                    name: `Config: ${key}`,
                    status: 'error',
                    message: 'Error al verificar'
                });
            }
        }

        // 6. PRUEBA DE TIEMPO DE ACTIVIDAD (UPTIME)
        const uptimeSeconds = os.uptime();
        const days = Math.floor(uptimeSeconds / 86400);
        const hours = Math.floor((uptimeSeconds % 86400) / 3600);
        checks.push({
            name: 'Tiempo Activo del Servidor',
            status: 'ok',
            message: `${days}d ${hours}h`
        });

        return checks;
    }
}
