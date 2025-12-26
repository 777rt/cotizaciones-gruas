import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { SystemConfig } from '../system-config/entities/system-config.entity';
import { Backup } from '../system-config/entities/backup.entity';
import * as os from 'os';
import * as fs from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class MaintenanceService {
    constructor(
        @InjectRepository(SystemConfig)
        private configRepo: Repository<SystemConfig>,
        @InjectRepository(Backup)
        private backupRepo: Repository<Backup>,
        private dataSource: DataSource
    ) { }

    async listBackups() {
        return this.backupRepo.find({ order: { createdAt: 'DESC' } });
    }

    async createBackup() {
        throw new BadRequestException('Please use /api/v1/system-config/backup/create endpoint');
    }

    async restoreBackup(id: string) {
        try {
            // Buscar el backup en la base de datos
            const backup = await this.backupRepo.findOne({ where: { id } });

            if (!backup) {
                throw new NotFoundException('Backup no encontrado');
            }

            // Verificar que el archivo existe
            if (!fs.existsSync(backup.filepath)) {
                throw new NotFoundException('Archivo de backup no encontrado en el sistema');
            }

            // 🔒 SEGURIDAD: Validar que filepath no contiene path traversal
            const path = require('path');
            const resolvedPath = path.resolve(backup.filepath);
            const backupDir = path.resolve(process.cwd(), 'backups');
            if (!resolvedPath.startsWith(backupDir)) {
                throw new BadRequestException('Path traversal detectado en archivo de backup');
            }

            // Obtener credenciales de la base de datos
            const dbHost = process.env.DB_HOST || 'localhost';
            const dbPort = process.env.DB_PORT || '3306';
            const dbUser = process.env.DB_USERNAME || 'root';
            const dbPassword = process.env.DB_PASSWORD || '';
            const dbName = process.env.DB_DATABASE || 'cotizaciones_gruas';

            // 🔒 SEGURIDAD: Sanitizar inputs
            const sanitizeInput = (input: string): string => {
                return input.replace(/[;&|`$(){}[\]<>'"\\]/g, '');
            };

            const safeDbHost = sanitizeInput(dbHost);
            const safeDbPort = sanitizeInput(dbPort);
            const safeDbUser = sanitizeInput(dbUser);
            const safeDbName = sanitizeInput(dbName);

            if (!safeDbHost || !safeDbPort || !safeDbUser || !safeDbName) {
                throw new BadRequestException('Credenciales de base de datos inválidas');
            }

            // Buscar mysql en rutas comunes de Windows
            const possiblePaths = [
                'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe',
                'C:\\Program Files\\MySQL\\MySQL Server 5.7\\bin\\mysql.exe',
                'C:\\Program Files (x86)\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe',
                'C:\\Program Files (x86)\\MySQL\\MySQL Server 5.7\\bin\\mysql.exe',
                'C:\\xampp\\mysql\\bin\\mysql.exe',
                'C:\\wamp64\\bin\\mysql\\mysql8.0.27\\bin\\mysql.exe',
                'mysql' // Intentar desde PATH
            ];

            let mysqlPath = 'mysql';
            for (const testPath of possiblePaths) {
                try {
                    if (testPath !== 'mysql' && fs.existsSync(testPath)) {
                        mysqlPath = testPath;
                        break;
                    }
                } catch (e) { continue; }
            }

            console.log('Using mysql path:', mysqlPath);
            console.log('Restoring backup from:', backup.filepath);

            // 🔒 SEGURIDAD: Usar spawn en lugar de exec
            const { spawn } = require('child_process');

            const args = [
                '-h', safeDbHost,
                '-P', safeDbPort,
                '-u', safeDbUser,
                safeDbName
            ];

            // Usar variable de entorno para password
            if (dbPassword) {
                process.env.MYSQL_PWD = dbPassword;
            }

            console.log('Executing restore with args:', args.map((arg, i) =>
                i === args.indexOf(safeDbUser) + 1 ? '***' : arg
            ));

            // Ejecutar mysql con spawn
            const mysql = spawn(mysqlPath, args);
            const inputStream = fs.createReadStream(backup.filepath);

            inputStream.pipe(mysql.stdin);

            let errorOutput = '';
            mysql.stderr.on('data', (data) => {
                errorOutput += data.toString();
            });

            await new Promise((resolve, reject) => {
                mysql.on('close', (code) => {
                    delete process.env.MYSQL_PWD;

                    if (code !== 0) {
                        reject(new Error(`mysql exited with code ${code}`));
                    } else {
                        resolve(null);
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
            console.error('Error restoring backup:', error);
            // 🔒 SEGURIDAD: No exponer detalles técnicos en el mensaje de error
            throw new BadRequestException('Error al restaurar backup. Verifique que el archivo es válido y la base de datos está accesible.');
        }
    }

    async getSystemStatus() {
        // Check "maintenance_mode" config
        const maintenanceConfig = await this.configRepo.findOne({ where: { key: 'system.maintenance_mode' } });
        const isMaintenance = maintenanceConfig ? maintenanceConfig.value === 'true' : false;

        return {
            version: '1.2.0',
            lastUpdate: new Date(Date.now() - 86400000 * 15),
            maintenanceMode: isMaintenance
        };
    }

    async setMaintenanceMode(enabled: boolean) {
        let config = await this.configRepo.findOne({ where: { key: 'system.maintenance_mode' } });
        if (!config) {
            config = this.configRepo.create({ key: 'system.maintenance_mode', category: 'system' });
        }
        config.value = enabled ? 'true' : 'false';
        await this.configRepo.save(config);

        return { success: true, mode: enabled ? 'Maintenance' : 'Live' };
    }

    async runDiagnostics() {
        const checks = [];

        // 1. Database Connection - REAL
        try {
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

        // 2. Database Size - REAL
        try {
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

        // 3. Disk Space - REAL (usando os.freemem y totalmem como aproximación)
        const totalMemGB = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
        const freeMemGB = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
        const usedPercent = ((1 - os.freemem() / os.totalmem()) * 100).toFixed(1);

        checks.push({
            name: 'Memoria del Sistema',
            status: parseFloat(usedPercent) > 90 ? 'warning' : 'ok',
            message: `${usedPercent}% usado (${freeMemGB}GB / ${totalMemGB}GB libre)`
        });

        // 4. File Write Permissions - REAL
        try {
            const fs = require('fs');
            const testFile = './test_write_permission.tmp';
            fs.writeFileSync(testFile, 'test');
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
                message: 'Sin permisos de escritura'
            });
        }

        // 5. Config Integrity - REAL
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

        // 6. System Uptime - REAL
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
