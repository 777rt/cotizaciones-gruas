import { Injectable } from '@nestjs/common';
import { LogLevel } from './observability-logger';

/**
 * Configuración de Nivel de Logging Dinámico
 * 
 * Permite al administrador ajustar el nivel de verbosidad de logs
 * en tiempo de ejecución sin reiniciar la aplicación.
 * 
 * Casos de uso:
 * 1. Producción normal: INFO o WARN (bajo costo)
 * 2. Incidente crítico: DEBUG o TRACE (alto detalle)
 * 3. Debugging específico: Elevar solo el módulo afectado
 * 
 * Beneficios FinOps:
 * - Reducir costos de ingesta de logs en operación normal
 * - Aumentar detalle solo cuando es necesario
 * - Control granular por módulo/categoría
 */

/**
 * Módulos del sistema que pueden tener niveles de log independientes
 */
export enum LoggingModule {
    // Módulos de negocio
    PRICING_ENGINE = 'pricing-engine',
    QUOTATION_SERVICE = 'quotation-service',
    CLIENT_SERVICE = 'client-service',
    EQUIPMENT_SERVICE = 'equipment-service',

    // Integraciones externas
    ERP_CONNECTOR = 'erp-connector',
    CRM_CONNECTOR = 'crm-connector',
    TARIFF_SYNC = 'tariff-sync',

    // Infraestructura
    DATABASE = 'database',
    CACHE = 'cache',
    API_GATEWAY = 'api-gateway',

    // Sistema
    AUTHENTICATION = 'authentication',
    AUTHORIZATION = 'authorization',
    OBSERVABILITY = 'observability',

    // Global (afecta a todos los módulos)
    GLOBAL = 'global',
}

/**
 * Configuración de nivel de log para un módulo
 */
export interface ModuleLogConfig {
    module: LoggingModule;
    level: LogLevel;
    enabled: boolean;
    updatedAt: Date;
    updatedBy?: string;
    reason?: string;
}

/**
 * Historial de cambios de configuración
 */
export interface LogConfigChange {
    timestamp: Date;
    module: LoggingModule;
    previousLevel: LogLevel;
    newLevel: LogLevel;
    changedBy: string;
    reason: string;
}

/**
 * Servicio de Gestión Dinámica de Niveles de Logging
 * 
 * Permite cambiar niveles de log en tiempo de ejecución sin reiniciar.
 * Implementa control granular por módulo para optimización de costos (FinOps).
 */
@Injectable()
export class DynamicLoggingService {
    // Configuración actual de niveles por módulo
    private moduleConfigs: Map<LoggingModule, ModuleLogConfig> = new Map();

    // Nivel global por defecto
    private globalLevel: LogLevel = LogLevel.INFO;

    // Historial de cambios (últimos 100)
    private changeHistory: LogConfigChange[] = [];

    // Límite de historial
    private readonly MAX_HISTORY = 100;

    constructor() {
        this.initializeDefaultLevels();
    }

    /**
     * Inicializa niveles por defecto para cada módulo
     * Producción: INFO o WARN (bajo costo)
     */
    private initializeDefaultLevels(): void {
        // Módulos de negocio: INFO
        this.setModuleLevel(LoggingModule.PRICING_ENGINE, LogLevel.INFO);
        this.setModuleLevel(LoggingModule.QUOTATION_SERVICE, LogLevel.INFO);
        this.setModuleLevel(LoggingModule.CLIENT_SERVICE, LogLevel.INFO);
        this.setModuleLevel(LoggingModule.EQUIPMENT_SERVICE, LogLevel.INFO);

        // Integraciones: WARN (solo problemas)
        this.setModuleLevel(LoggingModule.ERP_CONNECTOR, LogLevel.WARNING);
        this.setModuleLevel(LoggingModule.CRM_CONNECTOR, LogLevel.WARNING);
        this.setModuleLevel(LoggingModule.TARIFF_SYNC, LogLevel.WARNING);

        // Infraestructura: WARN
        this.setModuleLevel(LoggingModule.DATABASE, LogLevel.WARNING);
        this.setModuleLevel(LoggingModule.CACHE, LogLevel.WARNING);
        this.setModuleLevel(LoggingModule.API_GATEWAY, LogLevel.INFO);

        // Sistema: INFO
        this.setModuleLevel(LoggingModule.AUTHENTICATION, LogLevel.INFO);
        this.setModuleLevel(LoggingModule.AUTHORIZATION, LogLevel.INFO);
        this.setModuleLevel(LoggingModule.OBSERVABILITY, LogLevel.WARNING);

        // Global: INFO
        this.globalLevel = LogLevel.INFO;
    }

    /**
     * Establece el nivel de log para un módulo específico
     * 
     * @param module Módulo a configurar
     * @param level Nivel de log deseado
     * @param changedBy Usuario que realiza el cambio
     * @param reason Razón del cambio (para auditoría)
     */
    setModuleLevel(
        module: LoggingModule,
        level: LogLevel,
        changedBy?: string,
        reason?: string
    ): void {
        const previousConfig = this.moduleConfigs.get(module);
        const previousLevel = previousConfig?.level;

        const config: ModuleLogConfig = {
            module,
            level,
            enabled: true,
            updatedAt: new Date(),
            updatedBy: changedBy,
            reason,
        };

        this.moduleConfigs.set(module, config);

        // Registrar cambio en historial
        if (previousLevel && previousLevel !== level && changedBy) {
            this.recordChange({
                timestamp: new Date(),
                module,
                previousLevel,
                newLevel: level,
                changedBy,
                reason: reason || 'No especificado',
            });
        }

        console.log(
            `[DynamicLogging] Nivel de ${module} cambiado a ${level}` +
            (changedBy ? ` por ${changedBy}` : '') +
            (reason ? ` - Razón: ${reason}` : '')
        );
    }

    /**
     * Establece el nivel global (afecta a todos los módulos)
     */
    setGlobalLevel(level: LogLevel, changedBy?: string, reason?: string): void {
        const previousLevel = this.globalLevel;
        this.globalLevel = level;

        if (changedBy) {
            this.recordChange({
                timestamp: new Date(),
                module: LoggingModule.GLOBAL,
                previousLevel,
                newLevel: level,
                changedBy,
                reason: reason || 'Cambio global de nivel',
            });
        }

        console.log(
            `[DynamicLogging] Nivel GLOBAL cambiado a ${level}` +
            (changedBy ? ` por ${changedBy}` : '')
        );
    }

    /**
     * Obtiene el nivel de log efectivo para un módulo
     * Considera tanto el nivel del módulo como el global
     */
    getEffectiveLevel(module: LoggingModule): LogLevel {
        const config = this.moduleConfigs.get(module);

        if (!config || !config.enabled) {
            return this.globalLevel;
        }

        // Si el nivel del módulo es más restrictivo que el global, usar el global
        return this.isMoreVerbose(config.level, this.globalLevel)
            ? this.globalLevel
            : config.level;
    }

    /**
     * Verifica si un nivel de log está habilitado para un módulo
     */
    isLevelEnabled(module: LoggingModule, level: LogLevel): boolean {
        const effectiveLevel = this.getEffectiveLevel(module);
        return this.isLevelAllowed(level, effectiveLevel);
    }

    /**
     * Verifica si un nivel de log está permitido según el nivel efectivo
     */
    private isLevelAllowed(requestedLevel: LogLevel, effectiveLevel: LogLevel): boolean {
        const levels = [
            LogLevel.EMERGENCY,
            LogLevel.ALERT,
            LogLevel.CRITICAL,
            LogLevel.ERROR,
            LogLevel.WARNING,
            LogLevel.NOTICE,
            LogLevel.INFO,
            LogLevel.DEBUG,
        ];

        const requestedIndex = levels.indexOf(requestedLevel);
        const effectiveIndex = levels.indexOf(effectiveLevel);

        return requestedIndex <= effectiveIndex;
    }

    /**
     * Compara si un nivel es más verboso que otro
     */
    private isMoreVerbose(level1: LogLevel, level2: LogLevel): boolean {
        const levels = [
            LogLevel.EMERGENCY,
            LogLevel.ALERT,
            LogLevel.CRITICAL,
            LogLevel.ERROR,
            LogLevel.WARNING,
            LogLevel.NOTICE,
            LogLevel.INFO,
            LogLevel.DEBUG,
        ];

        return levels.indexOf(level1) > levels.indexOf(level2);
    }

    /**
     * Habilita o deshabilita logging para un módulo
     */
    setModuleEnabled(module: LoggingModule, enabled: boolean): void {
        const config = this.moduleConfigs.get(module);
        if (config) {
            config.enabled = enabled;
            config.updatedAt = new Date();
        }
    }

    /**
     * Obtiene la configuración actual de un módulo
     */
    getModuleConfig(module: LoggingModule): ModuleLogConfig | undefined {
        return this.moduleConfigs.get(module);
    }

    /**
     * Obtiene todas las configuraciones de módulos
     */
    getAllConfigs(): ModuleLogConfig[] {
        return Array.from(this.moduleConfigs.values());
    }

    /**
     * Obtiene el nivel global actual
     */
    getGlobalLevel(): LogLevel {
        return this.globalLevel;
    }

    /**
     * Registra un cambio en el historial
     */
    private recordChange(change: LogConfigChange): void {
        this.changeHistory.unshift(change);

        // Mantener solo los últimos MAX_HISTORY cambios
        if (this.changeHistory.length > this.MAX_HISTORY) {
            this.changeHistory = this.changeHistory.slice(0, this.MAX_HISTORY);
        }
    }

    /**
     * Obtiene el historial de cambios
     */
    getChangeHistory(limit: number = 20): LogConfigChange[] {
        return this.changeHistory.slice(0, limit);
    }

    /**
     * Restablece todos los niveles a los valores por defecto
     */
    resetToDefaults(changedBy?: string): void {
        this.initializeDefaultLevels();

        if (changedBy) {
            this.recordChange({
                timestamp: new Date(),
                module: LoggingModule.GLOBAL,
                previousLevel: this.globalLevel,
                newLevel: LogLevel.INFO,
                changedBy,
                reason: 'Restablecimiento a valores por defecto',
            });
        }

        console.log('[DynamicLogging] Niveles restablecidos a valores por defecto');
    }

    /**
     * Modo de emergencia: Eleva todos los niveles a DEBUG
     * Útil para debugging intensivo durante incidentes críticos
     */
    enableEmergencyMode(changedBy: string, reason: string): void {
        console.warn('[DynamicLogging] ⚠️ MODO DE EMERGENCIA ACTIVADO - Todos los niveles a DEBUG');

        this.setGlobalLevel(LogLevel.DEBUG, changedBy, `EMERGENCIA: ${reason}`);

        // Elevar módulos críticos a DEBUG
        const criticalModules = [
            LoggingModule.PRICING_ENGINE,
            LoggingModule.ERP_CONNECTOR,
            LoggingModule.TARIFF_SYNC,
            LoggingModule.DATABASE,
        ];

        criticalModules.forEach(module => {
            this.setModuleLevel(module, LogLevel.DEBUG, changedBy, `EMERGENCIA: ${reason}`);
        });
    }

    /**
     * Desactiva modo de emergencia y vuelve a niveles normales
     */
    disableEmergencyMode(changedBy: string): void {
        console.log('[DynamicLogging] ✅ Modo de emergencia desactivado');
        this.resetToDefaults(changedBy);
    }

    /**
     * Exporta la configuración actual (para persistencia)
     */
    exportConfig(): any {
        return {
            globalLevel: this.globalLevel,
            modules: Array.from(this.moduleConfigs.entries()).map(([module, config]) => ({
                module,
                ...config,
            })),
            exportedAt: new Date().toISOString(),
        };
    }

    /**
     * Importa una configuración (para restaurar)
     */
    importConfig(config: any): void {
        if (config.globalLevel) {
            this.globalLevel = config.globalLevel;
        }

        if (config.modules && Array.isArray(config.modules)) {
            config.modules.forEach((moduleConfig: any) => {
                this.moduleConfigs.set(moduleConfig.module, {
                    module: moduleConfig.module,
                    level: moduleConfig.level,
                    enabled: moduleConfig.enabled !== false,
                    updatedAt: new Date(moduleConfig.updatedAt),
                    updatedBy: moduleConfig.updatedBy,
                    reason: moduleConfig.reason,
                });
            });
        }

        console.log('[DynamicLogging] Configuración importada exitosamente');
    }
}

/**
 * Instancia singleton global del servicio
 */
export const dynamicLoggingService = new DynamicLoggingService();
