import {
    Controller,
    Get,
    Post,
    Put,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import {
    DynamicLoggingService,
    LoggingModule,
    ModuleLogConfig,
    LogConfigChange,
} from './dynamic-logging.service';
import { LogLevel } from './observability-logger';
import { JwtAuthGuard } from '../../modules/auth/guards/jwt-auth.guard';

/**
 * DTOs para la API
 */
class SetModuleLevelDto {
    module: LoggingModule;
    level: LogLevel;
    reason?: string;
}

class SetGlobalLevelDto {
    level: LogLevel;
    reason?: string;
}

class EmergencyModeDto {
    reason: string;
}

/**
 * Controlador de Administración de Logging Dinámico
 * 
 * Proporciona API REST para que los administradores gestionen
 * los niveles de logging en tiempo de ejecución sin reiniciar la aplicación.
 * 
 * Endpoints:
 * - GET /logging/config - Ver configuración actual
 * - GET /logging/modules - Listar todos los módulos
 * - GET /logging/history - Ver historial de cambios
 * - PUT /logging/module - Cambiar nivel de un módulo
 * - PUT /logging/global - Cambiar nivel global
 * - POST /logging/emergency/enable - Activar modo emergencia
 * - POST /logging/emergency/disable - Desactivar modo emergencia
 * - POST /logging/reset - Restablecer a valores por defecto
 * 
 * Seguridad: Solo accesible para administradores
 */
@Controller('logging')
@UseGuards(JwtAuthGuard)
export class DynamicLoggingController {
    constructor(
        private readonly loggingService: DynamicLoggingService,
    ) { }

    /**
     * GET /logging/config
     * Obtiene la configuración actual de todos los módulos
     */
    @Get('config')
    getConfig() {
        return {
            globalLevel: this.loggingService.getGlobalLevel(),
            modules: this.loggingService.getAllConfigs(),
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * GET /logging/modules
     * Lista todos los módulos disponibles con sus niveles actuales
     */
    @Get('modules')
    getModules() {
        const modules = Object.values(LoggingModule).map(module => ({
            module,
            config: this.loggingService.getModuleConfig(module),
            effectiveLevel: this.loggingService.getEffectiveLevel(module),
        }));

        return {
            modules,
            totalModules: modules.length,
        };
    }

    /**
     * GET /logging/modules/:module
     * Obtiene la configuración de un módulo específico
     */
    @Get('modules/:module')
    getModuleConfig(@Param('module') module: LoggingModule) {
        const config = this.loggingService.getModuleConfig(module);

        if (!config) {
            return {
                module,
                effectiveLevel: this.loggingService.getEffectiveLevel(module),
                usingGlobalLevel: true,
            };
        }

        return {
            ...config,
            effectiveLevel: this.loggingService.getEffectiveLevel(module),
        };
    }

    /**
     * GET /logging/history
     * Obtiene el historial de cambios de configuración
     */
    @Get('history')
    getHistory(@Query('limit') limit?: string) {
        const limitNum = limit ? parseInt(limit) : 20;
        const history = this.loggingService.getChangeHistory(limitNum);

        return {
            history,
            total: history.length,
        };
    }

    /**
     * PUT /logging/module
     * Cambia el nivel de log de un módulo específico
     * 
     * Body: { module: 'pricing-engine', level: 'debug', reason: 'Debugging cálculo de tarifas' }
     */
    @Put('module')
    setModuleLevel(@Body() dto: SetModuleLevelDto, @Request() req: any) {
        const userName = req.user?.nombre || req.user?.nombre_usuario || 'admin';

        this.loggingService.setModuleLevel(
            dto.module,
            dto.level,
            userName,
            dto.reason
        );

        return {
            success: true,
            message: `Nivel de ${dto.module} cambiado a ${dto.level}`,
            config: this.loggingService.getModuleConfig(dto.module),
            changedBy: userName,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * PUT /logging/global
     * Cambia el nivel de log global (afecta a todos los módulos)
     * 
     * Body: { level: 'info', reason: 'Volver a operación normal' }
     */
    @Put('global')
    setGlobalLevel(@Body() dto: SetGlobalLevelDto, @Request() req: any) {
        const userName = req.user?.nombre || req.user?.nombre_usuario || 'admin';

        this.loggingService.setGlobalLevel(
            dto.level,
            userName,
            dto.reason
        );

        return {
            success: true,
            message: `Nivel global cambiado a ${dto.level}`,
            globalLevel: this.loggingService.getGlobalLevel(),
            changedBy: userName,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * POST /logging/emergency/enable
     * Activa modo de emergencia (todos los niveles a DEBUG)
     * 
     * Body: { reason: 'Incidente crítico en cálculo de cotizaciones' }
     */
    @Post('emergency/enable')
    enableEmergencyMode(@Body() dto: EmergencyModeDto, @Request() req: any) {
        const userName = req.user?.nombre || req.user?.nombre_usuario || 'admin';

        this.loggingService.enableEmergencyMode(userName, dto.reason);

        return {
            success: true,
            message: '⚠️ MODO DE EMERGENCIA ACTIVADO - Todos los niveles elevados a DEBUG',
            warning: 'Esto generará un alto volumen de logs. Desactivar cuando se resuelva el incidente.',
            globalLevel: this.loggingService.getGlobalLevel(),
            changedBy: userName,
            reason: dto.reason,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * POST /logging/emergency/disable
     * Desactiva modo de emergencia y vuelve a niveles normales
     */
    @Post('emergency/disable')
    disableEmergencyMode(@Request() req: any) {
        const userName = req.user?.nombre || req.user?.nombre_usuario || 'admin';

        this.loggingService.disableEmergencyMode(userName);

        return {
            success: true,
            message: '✅ Modo de emergencia desactivado - Niveles restablecidos',
            globalLevel: this.loggingService.getGlobalLevel(),
            changedBy: userName,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * POST /logging/reset
     * Restablece todos los niveles a valores por defecto
     */
    @Post('reset')
    resetToDefaults(@Request() req: any) {
        const userName = req.user?.nombre || req.user?.nombre_usuario || 'admin';

        this.loggingService.resetToDefaults(userName);

        return {
            success: true,
            message: 'Niveles de logging restablecidos a valores por defecto',
            globalLevel: this.loggingService.getGlobalLevel(),
            changedBy: userName,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * GET /logging/levels
     * Lista todos los niveles de log disponibles
     */
    @Get('levels')
    getAvailableLevels() {
        return {
            levels: [
                { value: LogLevel.EMERGENCY, description: 'Sistema inutilizable', severity: 0 },
                { value: LogLevel.ALERT, description: 'Acción inmediata requerida', severity: 1 },
                { value: LogLevel.CRITICAL, description: 'Condiciones críticas', severity: 2 },
                { value: LogLevel.ERROR, description: 'Errores', severity: 3 },
                { value: LogLevel.WARNING, description: 'Advertencias', severity: 4 },
                { value: LogLevel.NOTICE, description: 'Normal pero significativo', severity: 5 },
                { value: LogLevel.INFO, description: 'Informativo', severity: 6 },
                { value: LogLevel.DEBUG, description: 'Depuración detallada', severity: 7 },
            ],
            recommendation: {
                production: 'INFO o WARNING',
                development: 'DEBUG',
                incident: 'DEBUG (solo módulos afectados)',
            },
        };
    }

    /**
     * GET /logging/export
     * Exporta la configuración actual (para backup)
     */
    @Get('export')
    exportConfig() {
        return this.loggingService.exportConfig();
    }

    /**
     * POST /logging/import
     * Importa una configuración (para restaurar)
     */
    @Post('import')
    importConfig(@Body() config: any, @Request() req: any) {
        const userName = req.user?.nombre || req.user?.nombre_usuario || 'admin';

        this.loggingService.importConfig(config);

        return {
            success: true,
            message: 'Configuración importada exitosamente',
            importedBy: userName,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * GET /logging/stats
     * Obtiene estadísticas de uso de logging
     */
    @Get('stats')
    getStats() {
        const configs = this.loggingService.getAllConfigs();

        const levelDistribution = configs.reduce((acc, config) => {
            acc[config.level] = (acc[config.level] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const enabledModules = configs.filter(c => c.enabled).length;
        const disabledModules = configs.filter(c => !c.enabled).length;

        return {
            totalModules: configs.length,
            enabledModules,
            disabledModules,
            globalLevel: this.loggingService.getGlobalLevel(),
            levelDistribution,
            recentChanges: this.loggingService.getChangeHistory(5).length,
        };
    }
}
