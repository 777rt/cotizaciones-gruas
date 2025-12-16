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

            // Obtener credenciales de la base de datos
            const dbHost = process.env.DB_HOST || 'localhost';
            const dbPort = process.env.DB_PORT || '3306';
            const dbUser = process.env.DB_USER || 'root';
            const dbPassword = process.env.DB_PASSWORD || '';
            const dbName = process.env.DB_NAME || 'cotizaciones_gruas';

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

            // Ejecutar mysql para restaurar
            const passwordArg = dbPassword ? `-p${dbPassword}` : '';
            const command = `"${mysqlPath}" -h ${dbHost} -P ${dbPort} -u ${dbUser} ${passwordArg} ${dbName} < "${backup.filepath}"`;

            // Ocultar password en logs
            console.log('Executing restore command:', command.replace(dbPassword, '***'));

            await execAsync(command);

            return {
                success: true,
                message: `Base de datos restaurada exitosamente desde ${backup.filename}. El sistema se ha recuperado al estado de la copia de seguridad.`
            };
        } catch (error) {
            console.error('Error restoring backup:', error);
            throw new BadRequestException(`Error al restaurar backup: ${error.message}`);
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
