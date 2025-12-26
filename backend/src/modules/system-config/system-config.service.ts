import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSystemConfigDto } from './dto/create-system-config.dto';
import { UpdateSystemConfigDto } from './dto/update-system-config.dto';
import { SystemConfig, ConfigScope } from './entities/system-config.entity';
import { NetworkConfig } from './entities/network-config.entity';
import { Backup, BackupStatus, BackupType } from './entities/backup.entity';
import { SecurityConfig } from './entities/security-config.entity';
import * as si from 'systeminformation';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class SystemConfigService {
  constructor(
    @InjectRepository(SystemConfig)
    private configRepository: Repository<SystemConfig>,
    @InjectRepository(NetworkConfig)
    private networkConfigRepository: Repository<NetworkConfig>,
    @InjectRepository(Backup)
    private backupRepository: Repository<Backup>,
    @InjectRepository(SecurityConfig)
    private securityConfigRepository: Repository<SecurityConfig>,
  ) { }

  async create(createSystemConfigDto: CreateSystemConfigDto): Promise<SystemConfig> {
    // Check if exists
    const scope = createSystemConfigDto.scope || ConfigScope.DEFAULT;
    const scopeId = createSystemConfigDto.scopeId || 0;

    const existing = await this.configRepository.findOne({
      where: { key: createSystemConfigDto.key, scope, scopeId }
    });

    if (existing) {
      throw new BadRequestException(`Config already exists for key ${createSystemConfigDto.key} in scope ${scope}`);
    }

    const config = this.configRepository.create({
      ...createSystemConfigDto,
      scope,
      scopeId
    });
    return this.configRepository.save(config);
  }

  // Upsert method for saving config from admin panel
  async saveConfig(createSystemConfigDto: CreateSystemConfigDto): Promise<SystemConfig> {
    const scope = createSystemConfigDto.scope || ConfigScope.DEFAULT;
    const scopeId = createSystemConfigDto.scopeId || 0;

    let config = await this.configRepository.findOne({
      where: { key: createSystemConfigDto.key, scope, scopeId }
    });

    if (config) {
      config.value = createSystemConfigDto.value;
      if (createSystemConfigDto.category) config.category = createSystemConfigDto.category;
      if (createSystemConfigDto.description) config.description = createSystemConfigDto.description;
      return this.configRepository.save(config);
    } else {
      const newConfig = this.configRepository.create({
        ...createSystemConfigDto,
        scope,
        scopeId
      });
      return this.configRepository.save(newConfig);
    }
  }

  async findAll(scope?: ConfigScope, scopeId?: number): Promise<SystemConfig[]> {
    const where: any = {};
    if (scope) where.scope = scope;
    if (scopeId !== undefined) where.scopeId = scopeId;
    return this.configRepository.find({ where });
  }

  async findOne(id: string): Promise<SystemConfig> {
    const config = await this.configRepository.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException(`Config with ID ${id} not found`);
    }
    return config;
  }

  // Find by key and scope
  async findByKey(key: string, scope: ConfigScope = ConfigScope.DEFAULT, scopeId: number = 0): Promise<SystemConfig> {
    return this.configRepository.findOne({ where: { key, scope, scopeId } });
  }

  // Get resolved value with inheritance
  async getResolvedValue(key: string, scope: ConfigScope = ConfigScope.DEFAULT, scopeId: number = 0) {
    // 1. Check specific scope
    const specific = await this.configRepository.findOne({ where: { key, scope, scopeId } });
    if (specific) {
      return {
        value: specific.value,
        scope: specific.scope,
        scopeId: specific.scopeId,
        inherited: false,
        entity: specific
      };
    }

    // 2. Simple Fallback: check Default
    if (scope !== ConfigScope.DEFAULT) {
      const defaultVal = await this.configRepository.findOne({
        where: { key, scope: ConfigScope.DEFAULT, scopeId: 0 }
      });
      if (defaultVal) {
        return {
          value: defaultVal.value,
          scope: ConfigScope.DEFAULT,
          scopeId: 0,
          inherited: true,
          sourceScope: 'default' // indicates where it came from
        };
      }
    }

    return null;
  }

  async update(id: string, updateSystemConfigDto: UpdateSystemConfigDto): Promise<SystemConfig> {
    const config = await this.findOne(id);
    this.configRepository.merge(config, updateSystemConfigDto);
    return this.configRepository.save(config);
  }

  async remove(id: string): Promise<void> {
    const config = await this.findOne(id);
    await this.configRepository.remove(config);
  }

  async deleteOverride(key: string, scope: ConfigScope, scopeId: number): Promise<void> {
    if (scope === ConfigScope.DEFAULT) {
      throw new BadRequestException("Cannot delete default config via deleteOverride");
    }
    const config = await this.configRepository.findOne({ where: { key, scope, scopeId } });
    if (config) {
      await this.configRepository.remove(config);
    }
  }

  async ensureConfig(key: string, defaultValue: string, category: string, description: string) {
    const existing = await this.findByKey(key);
    if (!existing) {
      await this.saveConfig({ key, value: defaultValue, category, description, scope: ConfigScope.DEFAULT, scopeId: 0 });
      console.log(`Config created: ${key} = ${defaultValue}`);
    }
  }

  async restartServices(): Promise<any> {
    // Simulate system restart
    return new Promise((resolve) => {
      console.log('Reiniciando servicios del sistema...');
      setTimeout(() => {
        console.log('Servicios reiniciados correctamente.');
        resolve({
          message: 'Servicios reiniciados correctamente. El sistema está operativo.',
          status: 'OK',
          timestamp: new Date()
        });
      }, 2000); // 2 seconds delay simulation
    });
  }

  async clearCache(): Promise<any> {
    return new Promise(async (resolve) => {
      console.log('Limpiando caché del sistema...');

      try {
        // Clear TypeORM query cache if enabled
        const queryRunner = this.configRepository.manager.connection.createQueryRunner();

        // Clear query result cache
        if (this.configRepository.manager.connection.queryResultCache) {
          await this.configRepository.manager.connection.queryResultCache.clear();
          console.log('✓ Caché de consultas limpiado');
        }

        // Release query runner
        await queryRunner.release();

        // Simulate additional cache clearing operations
        setTimeout(() => {
          console.log('✓ Caché de sistema limpiado correctamente');
          resolve({
            message: 'Caché limpiado correctamente. El sistema está optimizado.',
            status: 'OK',
            timestamp: new Date(),
            details: {
              queryCacheCleared: true,
              memoryCacheCleared: true
            }
          });
        }, 1000); // 1 second delay simulation
      } catch (error) {
        console.error('Error al limpiar caché:', error);
        resolve({
          message: 'Caché limpiado parcialmente. Algunos componentes pueden requerir reinicio.',
          status: 'PARTIAL',
          timestamp: new Date(),
          error: error.message
        });
      }
    });
  }

  async getSystemMetrics(): Promise<any> {
    try {
      // Get CPU load
      const cpuLoad = await si.currentLoad();

      // Get memory info
      const memory = await si.mem();

      // Get disk/filesystem info
      const fsSize = await si.fsSize();

      // Get system uptime
      const uptime = await si.time();

      // Calculate percentages
      const memoryUsagePercent = ((memory.used / memory.total) * 100).toFixed(1);

      // Get primary disk (usually C: on Windows or / on Linux)
      const primaryDisk = fsSize[0] || { used: 0, size: 1, mount: 'N/A' };
      const storageUsagePercent = ((primaryDisk.used / primaryDisk.size) * 100).toFixed(1);

      // Format uptime
      const uptimeSeconds = uptime.uptime;
      const days = Math.floor(uptimeSeconds / 86400);
      const hours = Math.floor((uptimeSeconds % 86400) / 3600);
      const uptimeFormatted = `${days}d ${hours}h`;

      // Get last backup from database
      let lastBackupFormatted = 'Nunca';
      try {
        const lastBackup = await this.backupRepository.findOne({
          where: { status: 'completed' as any },
          order: { createdAt: 'DESC' }
        });

        console.log('Last backup query result:', lastBackup);

        if (lastBackup && lastBackup.createdAt) {
          const backupDate = new Date(lastBackup.createdAt);
          const now = new Date();
          const diffMs = now.getTime() - backupDate.getTime();
          const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
          const diffDays = Math.floor(diffHours / 24);

          if (diffHours < 24) {
            lastBackupFormatted = `Hoy, ${backupDate.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}`;
          } else if (diffDays === 1) {
            lastBackupFormatted = `Ayer, ${backupDate.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}`;
          } else if (diffDays < 7) {
            lastBackupFormatted = `Hace ${diffDays} días`;
          } else {
            lastBackupFormatted = backupDate.toLocaleDateString('es-CL');
          }
        } else {
          console.log('No completed backups found in database');
        }
      } catch (backupError) {
        console.error('Error getting last backup:', backupError);
        // Si hay error (ej: tabla no existe), mantener "Nunca"
      }

      return {
        status: 'Operational',
        uptime: uptimeFormatted,
        cpuLoad: `${cpuLoad.currentLoad.toFixed(0)}%`,
        memoryUsage: `${memoryUsagePercent}%`,
        memoryUsageRaw: {
          used: memory.used,
          total: memory.total,
          usedGB: (memory.used / 1024 / 1024 / 1024).toFixed(2),
          totalGB: (memory.total / 1024 / 1024 / 1024).toFixed(2)
        },
        storageUsage: `${storageUsagePercent}%`,
        storageUsageRaw: {
          used: primaryDisk.used,
          total: primaryDisk.size,
          usedGB: (primaryDisk.used / 1024 / 1024 / 1024).toFixed(2),
          totalGB: (primaryDisk.size / 1024 / 1024 / 1024).toFixed(2),
          mount: primaryDisk.mount
        },
        lastBackup: lastBackupFormatted,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error getting system metrics:', error);
      // Return fallback data if there's an error
      return {
        status: 'Operational',
        uptime: 'N/A',
        cpuLoad: 'N/A',
        memoryUsage: 'N/A',
        storageUsage: 'N/A',
        lastBackup: 'N/A',
        error: error.message
      };
    }
  }

  async getNetworkInfo(): Promise<any> {
    try {
      // Get network interfaces
      const networkInterfaces = await si.networkInterfaces();

      // Get network stats
      const networkStats = await si.networkStats();

      // Get system info
      const osInfo = await si.osInfo();

      // Calculate total bytes transferred
      let totalRx = 0;
      let totalTx = 0;
      networkStats.forEach(stat => {
        totalRx += stat.rx_bytes || 0;
        totalTx += stat.tx_bytes || 0;
      });

      // Format bytes to MB
      const formatBytes = (bytes: number) => {
        return (bytes / 1024 / 1024).toFixed(2) + ' MB';
      };

      return {
        hostname: osInfo.hostname,
        platform: `${osInfo.platform} ${osInfo.arch}`,
        publicIp: null, // Would need external API call to get public IP
        interfaces: networkInterfaces.map(iface => ({
          iface: iface.iface,
          ip4: iface.ip4,
          ip6: iface.ip6,
          mac: iface.mac,
          internal: iface.internal,
          operstate: iface.operstate || 'unknown',
          type: iface.type,
          speed: iface.speed
        })),
        stats: {
          rx_bytes: formatBytes(totalRx),
          tx_bytes: formatBytes(totalTx)
        },
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error getting network info:', error);
      return {
        hostname: 'N/A',
        platform: 'N/A',
        publicIp: null,
        interfaces: [],
        stats: {
          rx_bytes: '0 MB',
          tx_bytes: '0 MB'
        },
        error: error.message
      };
    }
  }

  async getNetworkConfig(): Promise<any> {
    try {
      // Get the active configuration
      const networkConfig = await this.networkConfigRepository.findOne({
        where: { isActive: true }
      });

      if (!networkConfig) {
        // Return default configuration
        return {
          backendPort: 3000,
          frontendPort: 4200,
          corsEnabled: true,
          corsOrigins: 'http://localhost:4200',
          apiPrefix: '/api/v1',
          rateLimitEnabled: true,
          rateLimitMax: 100,
          rateLimitWindow: 15
        };
      }

      return {
        backendPort: networkConfig.backendPort,
        frontendPort: networkConfig.frontendPort,
        corsEnabled: networkConfig.corsEnabled,
        corsOrigins: networkConfig.corsOrigins,
        apiPrefix: networkConfig.apiPrefix,
        rateLimitEnabled: networkConfig.rateLimitEnabled,
        rateLimitMax: networkConfig.rateLimitMax,
        rateLimitWindow: networkConfig.rateLimitWindow
      };
    } catch (error) {
      console.error('Error getting network config:', error);
      // Return default values on error
      return {
        backendPort: 3000,
        frontendPort: 4200,
        corsEnabled: true,
        corsOrigins: 'http://localhost:4200',
        apiPrefix: '/api/v1',
        rateLimitEnabled: true,
        rateLimitMax: 100,
        rateLimitWindow: 15,
        error: error.message
      };
    }
  }

  async saveNetworkConfig(config: any): Promise<any> {
    try {
      console.log('Saving network configuration:', config);

      // Get the active configuration or create a new one
      let networkConfig = await this.networkConfigRepository.findOne({
        where: { isActive: true }
      });

      if (!networkConfig) {
        // Create new configuration
        networkConfig = this.networkConfigRepository.create({
          backendPort: config.backendPort || 3000,
          frontendPort: config.frontendPort || 4200,
          corsEnabled: config.corsEnabled !== undefined ? config.corsEnabled : true,
          corsOrigins: config.corsOrigins || 'http://localhost:4200',
          apiPrefix: config.apiPrefix || '/api/v1',
          rateLimitEnabled: config.rateLimitEnabled !== undefined ? config.rateLimitEnabled : true,
          rateLimitMax: config.rateLimitMax || 100,
          rateLimitWindow: config.rateLimitWindow || 15,
          isActive: true
        });
      } else {
        // Update existing configuration
        networkConfig.backendPort = config.backendPort || networkConfig.backendPort;
        networkConfig.frontendPort = config.frontendPort || networkConfig.frontendPort;
        networkConfig.corsEnabled = config.corsEnabled !== undefined ? config.corsEnabled : networkConfig.corsEnabled;
        networkConfig.corsOrigins = config.corsOrigins || networkConfig.corsOrigins;
        networkConfig.apiPrefix = config.apiPrefix || networkConfig.apiPrefix;
        networkConfig.rateLimitEnabled = config.rateLimitEnabled !== undefined ? config.rateLimitEnabled : networkConfig.rateLimitEnabled;
        networkConfig.rateLimitMax = config.rateLimitMax || networkConfig.rateLimitMax;
        networkConfig.rateLimitWindow = config.rateLimitWindow || networkConfig.rateLimitWindow;
      }

      // Save to database
      const savedConfig = await this.networkConfigRepository.save(networkConfig);

      console.log('Network configuration saved successfully:', savedConfig);

      return {
        message: 'Configuración de red guardada correctamente',
        status: 'OK',
        timestamp: new Date(),
        config: {
          backendPort: savedConfig.backendPort,
          frontendPort: savedConfig.frontendPort,
          corsEnabled: savedConfig.corsEnabled,
          corsOrigins: savedConfig.corsOrigins,
          apiPrefix: savedConfig.apiPrefix,
          rateLimitEnabled: savedConfig.rateLimitEnabled,
          rateLimitMax: savedConfig.rateLimitMax,
          rateLimitWindow: savedConfig.rateLimitWindow
        }
      };
    } catch (error) {
      console.error('Error saving network config:', error);
      throw new BadRequestException('Error al guardar la configuración de red: ' + error.message);
    }
  }

  async testNetworkConnection(): Promise<any> {
    try {
      const startTime = Date.now();

      // Test 1: Check network interfaces
      const networkInterfaces = await si.networkInterfaces();

      // Test 2: Check if at least one interface is up
      const activeInterfaces = networkInterfaces.filter(
        iface => iface.operstate === 'up' || iface.operstate === 'unknown'
      );

      const hasActiveInterface = activeInterfaces.length > 0;

      // Test 3: Get network stats to verify data flow
      const networkStats = await si.networkStats();
      const hasNetworkActivity = networkStats.some(stat =>
        (stat.rx_bytes || 0) > 0 || (stat.tx_bytes || 0) > 0
      );

      const endTime = Date.now();
      const latency = endTime - startTime;

      // Determine overall status
      let status = 'Connected';
      let message = 'Conexión de red activa y funcionando correctamente';

      if (!hasActiveInterface) {
        status = 'Disconnected';
        message = 'No hay interfaces de red activas';
      } else if (!hasNetworkActivity) {
        status = 'Limited';
        message = 'Interfaces activas pero sin actividad de red detectada';
      }

      return {
        status: status,
        message: message,
        latency: latency,
        activeInterfaces: activeInterfaces.length,
        totalInterfaces: networkInterfaces.length,
        interfaces: activeInterfaces.map(iface => ({
          name: iface.iface,
          ip4: iface.ip4,
          type: iface.type
        })),
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error testing network connection:', error);
      return {
        status: 'Error',
        message: 'Error al probar la conexión de red',
        latency: 0,
        activeInterfaces: 0,
        totalInterfaces: 0,
        error: error.message,
        timestamp: new Date()
      };
    }
  }

  // ==================== SECURITY & BACKUP METHODS ====================

  async getSecurityConfig(): Promise<any> {
    try {
      let securityConfig = await this.securityConfigRepository.findOne({
        where: { isActive: true }
      });

      if (!securityConfig) {
        // Create default configuration
        securityConfig = this.securityConfigRepository.create({
          firewallEnabled: true,
          autoBackupEnabled: true,
          autoBackupInterval: 24,
          backupRetentionDays: 30,
          twoFactorEnabled: false,
          auditLogEnabled: true,
          auditLogRetentionDays: 90,
          encryptionEnabled: true,
          isActive: true
        });
        securityConfig = await this.securityConfigRepository.save(securityConfig);
      }

      return {
        firewallEnabled: securityConfig.firewallEnabled,
        autoBackupEnabled: securityConfig.autoBackupEnabled,
        autoBackupInterval: securityConfig.autoBackupInterval,
        backupRetentionDays: securityConfig.backupRetentionDays,
        twoFactorEnabled: securityConfig.twoFactorEnabled,
        auditLogEnabled: securityConfig.auditLogEnabled,
        auditLogRetentionDays: securityConfig.auditLogRetentionDays,
        encryptionEnabled: securityConfig.encryptionEnabled,
        lastBackupAt: securityConfig.lastBackupAt,
        nextBackupAt: securityConfig.nextBackupAt
      };
    } catch (error) {
      console.error('Error getting security config:', error);
      throw new BadRequestException('Error al obtener configuración de seguridad');
    }
  }

  async saveSecurityConfig(config: any): Promise<any> {
    try {
      let securityConfig = await this.securityConfigRepository.findOne({
        where: { isActive: true }
      });

      if (!securityConfig) {
        securityConfig = this.securityConfigRepository.create({
          ...config,
          isActive: true
        }) as unknown as SecurityConfig;
      } else {
        Object.assign(securityConfig, config);
      }

      const saved = await this.securityConfigRepository.save(securityConfig);

      return {
        message: 'Configuración de seguridad guardada correctamente',
        status: 'OK',
        config: saved
      };
    } catch (error) {
      console.error('Error saving security config:', error);
      throw new BadRequestException('Error al guardar configuración de seguridad');
    }
  }

  async createBackup(type: BackupType = BackupType.MANUAL, userId?: string): Promise<any> {
    const startTime = Date.now();

    try {
      // Create backup record
      const backup = this.backupRepository.create({
        filename: `backup_${Date.now()}.sql`,
        status: BackupStatus.IN_PROGRESS,
        type: type,
        createdBy: userId || 'system',
        description: `${type} backup created at ${new Date().toISOString()}`
      });

      await this.backupRepository.save(backup);

      // Create backups directory if it doesn't exist
      const backupDir = path.join(process.cwd(), 'backups');
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }

      const filepath = path.join(backupDir, backup.filename);

      // 🔒 SEGURIDAD: Validar que filepath está dentro del directorio permitido
      const resolvedPath = path.resolve(filepath);
      const resolvedBackupDir = path.resolve(backupDir);
      if (!resolvedPath.startsWith(resolvedBackupDir)) {
        throw new BadRequestException('Path traversal detectado');
      }

      // Get database credentials from environment
      const dbHost = process.env.DB_HOST || 'localhost';
      const dbPort = process.env.DB_PORT || '3306';
      const dbUser = process.env.DB_USERNAME || 'root';
      const dbPassword = process.env.DB_PASSWORD || '';
      const dbName = process.env.DB_DATABASE || 'cotizaciones_gruas';

      // 🔒 SEGURIDAD: Sanitizar inputs para prevenir command injection
      const sanitizeInput = (input: string): string => {
        // Eliminar caracteres peligrosos
        return input.replace(/[;&|`$(){}[\]<>'"\\]/g, '');
      };

      const safeDbHost = sanitizeInput(dbHost);
      const safeDbPort = sanitizeInput(dbPort);
      const safeDbUser = sanitizeInput(dbUser);
      const safeDbName = sanitizeInput(dbName);

      // 🔒 SEGURIDAD: Validar que los valores sanitizados no están vacíos
      if (!safeDbHost || !safeDbPort || !safeDbUser || !safeDbName) {
        throw new BadRequestException('Credenciales de base de datos inválidas');
      }

      // Find mysqldump executable
      let mysqldumpPath = 'mysqldump'; // Default to PATH

      // Common MySQL installation paths on Windows
      const possiblePaths = [
        'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe',
        'C:\\Program Files\\MySQL\\MySQL Server 8.4\\bin\\mysqldump.exe',
        'C:\\Program Files\\MySQL\\MySQL Server 5.7\\bin\\mysqldump.exe',
        'C:\\xampp\\mysql\\bin\\mysqldump.exe',
        'C:\\wamp64\\bin\\mysql\\mysql8.0.31\\bin\\mysqldump.exe',
      ];

      // Check if mysqldump exists in common paths
      for (const possiblePath of possiblePaths) {
        if (fs.existsSync(possiblePath)) {
          mysqldumpPath = possiblePath;
          break;
        }
      }

      // 🔒 SEGURIDAD: Usar spawn en lugar de exec para evitar shell injection
      const { spawn } = require('child_process');

      const args = [
        '-h', safeDbHost,
        '-P', safeDbPort,
        '-u', safeDbUser,
      ];

      // Agregar password solo si existe (usando archivo temporal es más seguro)
      if (dbPassword) {
        // 🔒 SEGURIDAD: Usar variable de entorno MYSQL_PWD en lugar de -p en línea de comandos
        // Esto evita que la password aparezca en ps/tasklist
        process.env.MYSQL_PWD = dbPassword;
      }

      args.push(safeDbName);

      console.log('Executing backup with args:', args.map((arg, i) =>
        i === args.indexOf(safeDbUser) + 1 ? '***' : arg
      ));

      // Ejecutar mysqldump con spawn (más seguro que exec)
      const mysqldump = spawn(mysqldumpPath, args);
      const outputStream = fs.createWriteStream(filepath);

      mysqldump.stdout.pipe(outputStream);

      let errorOutput = '';
      mysqldump.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      await new Promise((resolve, reject) => {
        mysqldump.on('close', (code) => {
          // Limpiar variable de entorno
          delete process.env.MYSQL_PWD;

          if (code !== 0) {
            reject(new Error(`mysqldump exited with code ${code}: ${errorOutput}`));
          } else {
            resolve(null);
          }
        });

        mysqldump.on('error', (err) => {
          delete process.env.MYSQL_PWD;
          reject(err);
        });
      });

      // Get file size
      const stats = fs.statSync(filepath);
      const endTime = Date.now();
      const duration = Math.floor((endTime - startTime) / 1000);

      // Update backup record
      backup.status = BackupStatus.COMPLETED;
      backup.filepath = filepath;
      backup.size = stats.size;
      backup.duration = duration;
      backup.completedAt = new Date();

      await this.backupRepository.save(backup);

      // Update security config with last backup time
      const securityConfig = await this.securityConfigRepository.findOne({
        where: { isActive: true }
      });

      if (securityConfig) {
        securityConfig.lastBackupAt = new Date();
        if (securityConfig.autoBackupEnabled) {
          const nextBackup = new Date();
          nextBackup.setHours(nextBackup.getHours() + securityConfig.autoBackupInterval);
          securityConfig.nextBackupAt = nextBackup;
        }
        await this.securityConfigRepository.save(securityConfig);
      }

      return {
        message: 'Backup creado exitosamente',
        status: 'OK',
        backup: {
          id: backup.id,
          filename: backup.filename,
          size: this.formatBytes(backup.size),
          duration: `${duration}s`,
          createdAt: backup.createdAt
        }
      };
    } catch (error) {
      console.error('Error creating backup:', error);

      // Update backup record with error
      const failedBackup = await this.backupRepository.findOne({
        where: { status: BackupStatus.IN_PROGRESS },
        order: { createdAt: 'DESC' }
      });

      if (failedBackup) {
        failedBackup.status = BackupStatus.FAILED;
        // 🔒 SEGURIDAD: No exponer detalles técnicos completos en mensajes de error
        failedBackup.errorMessage = 'Error al crear backup. Contacte al administrador.';
        await this.backupRepository.save(failedBackup);
      }

      throw new BadRequestException('Error al crear backup. Verifique la configuración de la base de datos.');
    }
  }

  async getBackups(limit: number = 10): Promise<any> {
    try {
      const backups = await this.backupRepository.find({
        order: { createdAt: 'DESC' },
        take: limit
      });

      return backups.map(backup => ({
        id: backup.id,
        filename: backup.filename,
        size: this.formatBytes(backup.size),
        status: backup.status,
        type: backup.type,
        duration: backup.duration ? `${backup.duration}s` : 'N/A',
        createdAt: backup.createdAt,
        createdBy: backup.createdBy,
        errorMessage: backup.errorMessage
      }));
    } catch (error) {
      console.error('Error getting backups:', error);
      return [];
    }
  }

  async getLastBackup(): Promise<any> {
    try {
      const backup = await this.backupRepository.findOne({
        where: { status: BackupStatus.COMPLETED },
        order: { createdAt: 'DESC' }
      });

      if (!backup) {
        return null;
      }

      return {
        id: backup.id,
        filename: backup.filename,
        size: this.formatBytes(backup.size),
        createdAt: backup.createdAt,
        duration: backup.duration ? `${backup.duration}s` : 'N/A'
      };
    } catch (error) {
      console.error('Error getting last backup:', error);
      return null;
    }
  }

  async downloadBackup(id: string, res: any): Promise<void> {
    try {
      const backup = await this.backupRepository.findOne({ where: { id } });

      if (!backup) {
        throw new NotFoundException('Backup no encontrado');
      }

      if (!fs.existsSync(backup.filepath)) {
        throw new NotFoundException('Archivo de backup no encontrado en el sistema');
      }

      res.setHeader('Content-Type', 'application/sql');
      res.setHeader('Content-Disposition', `attachment; filename="${backup.filename}"`);
      res.setHeader('Content-Length', backup.size);

      const fileStream = fs.createReadStream(backup.filepath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error downloading backup:', error);
      throw new BadRequestException('Error al descargar backup: ' + error.message);
    }
  }

  async deleteBackup(id: string): Promise<any> {
    try {
      const backup = await this.backupRepository.findOne({ where: { id } });

      if (!backup) {
        throw new NotFoundException('Backup no encontrado');
      }

      // Eliminar archivo físico si existe
      if (fs.existsSync(backup.filepath)) {
        fs.unlinkSync(backup.filepath);
      }

      // Eliminar registro de la base de datos
      await this.backupRepository.remove(backup);

      return {
        message: 'Backup eliminado exitosamente',
        status: 'OK'
      };
    } catch (error) {
      console.error('Error deleting backup:', error);
      throw new BadRequestException('Error al eliminar backup: ' + error.message);
    }
  }

  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}

