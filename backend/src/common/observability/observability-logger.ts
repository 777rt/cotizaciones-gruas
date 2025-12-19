import { Injectable, Logger as NestLogger } from '@nestjs/common';
import { TraceContextManager, TraceContext } from './trace-context';
import { dynamicLoggingService, LoggingModule } from './dynamic-logging.service';

/**
 * Niveles de severidad del log
 * Basado en RFC 5424 (Syslog Protocol)
 */
export enum LogLevel {
    EMERGENCY = 'emergency', // Sistema inutilizable
    ALERT = 'alert',         // Acción inmediata requerida
    CRITICAL = 'critical',   // Condiciones críticas
    ERROR = 'error',         // Errores que requieren atención
    WARNING = 'warning',     // Condiciones de advertencia
    NOTICE = 'notice',       // Eventos normales pero significativos
    INFO = 'info',           // Mensajes informativos
    DEBUG = 'debug',         // Información de depuración
}

/**
 * Categorías de eventos de negocio
 * Permite clasificar logs por dominio funcional
 */
export enum LogCategory {
    // Operaciones de negocio
    COTIZACION = 'cotizacion',
    CLIENTE = 'cliente',
    EQUIPO = 'equipo',
    USUARIO = 'usuario',

    // Operaciones técnicas
    DATABASE = 'database',
    API = 'api',
    AUTH = 'auth',
    INTEGRATION = 'integration',

    // Seguridad y auditoría
    SECURITY = 'security',
    AUDIT = 'audit',

    // Sistema
    SYSTEM = 'system',
    PERFORMANCE = 'performance',
}

/**
 * Estructura de log estructurado
 * Cumple con el estándar de observabilidad para sistemas críticos B2B
 */
export interface StructuredLog {
    // Identificación temporal
    timestamp: string;

    // Trazabilidad distribuida
    traceId: string;
    spanId?: string;
    parentSpanId?: string;

    // Severidad y categorización
    level: LogLevel;
    category: LogCategory;

    // Mensaje y contexto
    message: string;
    service: string;

    // Contexto de usuario
    userId?: number;
    userName?: string;
    userRole?: string;

    // Contexto de negocio
    operationType?: string;
    resourceId?: number | string;
    resourceType?: string;

    // Contexto técnico
    method?: string;
    path?: string;
    statusCode?: number;
    duration?: number; // en milisegundos

    // Información de error
    error?: {
        name: string;
        message: string;
        stack?: string;
        code?: string;
    };

    // Métricas de rendimiento
    metrics?: {
        cpuUsage?: number;
        memoryUsage?: number;
        dbQueryTime?: number;
        externalApiTime?: number;
    };

    // Contexto de red
    clientIp?: string;
    userAgent?: string;

    // Datos adicionales
    metadata?: Record<string, any>;

    // Datos de negocio sensibles (para auditoría forense)
    businessData?: {
        cotizacionId?: number;
        clienteId?: number;
        equipoId?: number;
        montoTotal?: number;
        estadoAnterior?: string;
        estadoNuevo?: string;
        cambiosRealizados?: string[];
    };
}

/**
 * Logger Estructurado para Observabilidad con Control Dinámico de Niveles
 * 
 * Implementa logging estructurado con correlación distribuida para sistemas B2B críticos.
 * Cada log incluye trace_id para reconstrucción forense completa de transacciones.
 * 
 * NUEVO: Soporte para gestión dinámica de niveles de logging en tiempo de ejecución.
 */
@Injectable()
export class ObservabilityLogger {
    private readonly nestLogger = new NestLogger('ObservabilityLogger');
    private readonly serviceName: string;
    private readonly module: LoggingModule;

    constructor(
        serviceName: string = 'cotizaciones-gruas-backend',
        module: LoggingModule = LoggingModule.GLOBAL
    ) {
        this.serviceName = serviceName;
        this.module = module;
    }


    /**
     * Crea un log estructurado base con contexto de trazabilidad
     */
    private createBaseLog(
        level: LogLevel,
        category: LogCategory,
        message: string,
        metadata?: Record<string, any>
    ): StructuredLog {
        const context = TraceContextManager.getContext();

        return {
            timestamp: new Date().toISOString(),
            traceId: TraceContextManager.getTraceId(),
            spanId: context?.spanId,
            parentSpanId: context?.parentSpanId,
            level,
            category,
            message,
            service: this.serviceName,
            userId: context?.userId,
            userName: context?.userName,
            userRole: context?.userRole,
            operationType: context?.operationType,
            resourceId: context?.resourceId,
            clientIp: context?.clientIp,
            userAgent: context?.userAgent,
            metadata: {
                ...context?.metadata,
                ...metadata,
            },
        };
    }

    /**
     * Formatea y emite el log
     * 
     * NUEVO: Verifica el nivel dinámico antes de emitir.
     * Si el nivel del log no está habilitado según la configuración dinámica,
     * el log no se emite (optimización de costos FinOps).
     */
    private emit(log: StructuredLog): void {
        // Verificar si el nivel está habilitado para este módulo
        if (!dynamicLoggingService.isLevelEnabled(this.module, log.level)) {
            // Log no habilitado, no emitir (ahorro de costos)
            return;
        }

        // En producción, esto se enviaría a un sistema de agregación de logs
        // como ELK Stack, Datadog, New Relic, etc.
        const logString = JSON.stringify(log);

        switch (log.level) {
            case LogLevel.EMERGENCY:
            case LogLevel.ALERT:
            case LogLevel.CRITICAL:
            case LogLevel.ERROR:
                this.nestLogger.error(logString);
                break;
            case LogLevel.WARNING:
                this.nestLogger.warn(logString);
                break;
            case LogLevel.DEBUG:
                this.nestLogger.debug(logString);
                break;
            default:
                this.nestLogger.log(logString);
        }
    }


    /**
     * Log de emergencia - Sistema inutilizable
     */
    emergency(message: string, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.EMERGENCY, LogCategory.SYSTEM, message, metadata);
        this.emit(log);
    }

    /**
     * Log de alerta - Acción inmediata requerida
     */
    alert(message: string, category: LogCategory, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.ALERT, category, message, metadata);
        this.emit(log);
    }

    /**
     * Log crítico - Condiciones críticas del sistema
     */
    critical(message: string, category: LogCategory, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.CRITICAL, category, message, metadata);
        this.emit(log);
    }

    /**
     * Log de error - Errores que requieren atención
     */
    error(message: string, category: LogCategory, error?: Error, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.ERROR, category, message, metadata);

        if (error) {
            log.error = {
                name: error.name,
                message: error.message,
                stack: error.stack,
                code: (error as any).code,
            };
        }

        this.emit(log);
    }

    /**
     * Log de advertencia
     */
    warning(message: string, category: LogCategory, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.WARNING, category, message, metadata);
        this.emit(log);
    }

    /**
     * Log informativo
     */
    info(message: string, category: LogCategory, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.INFO, category, message, metadata);
        this.emit(log);
    }

    /**
     * Log de depuración
     */
    debug(message: string, category: LogCategory, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.DEBUG, category, message, metadata);
        this.emit(log);
    }

    /**
     * Log genérico con nivel personalizado
     */
    log(level: LogLevel, message: string, category: LogCategory, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(level, category, message, metadata);
        this.emit(log);
    }

    /**
     * Log de notice - Eventos normales pero significativos
     */
    notice(message: string, category: LogCategory, metadata?: Record<string, any>): void {
        const log = this.createBaseLog(LogLevel.NOTICE, category, message, metadata);
        this.emit(log);
    }


    /**
     * Log de auditoría de negocio
     * Específico para eventos que requieren trazabilidad forense completa
     */
    audit(
        message: string,
        businessData: StructuredLog['businessData'],
        metadata?: Record<string, any>
    ): void {
        const log = this.createBaseLog(LogLevel.NOTICE, LogCategory.AUDIT, message, metadata);
        log.businessData = businessData;
        this.emit(log);
    }

    /**
     * Log de rendimiento
     * Registra métricas de performance para análisis de SLA
     */
    performance(
        operation: string,
        duration: number,
        metrics?: StructuredLog['metrics'],
        metadata?: Record<string, any>
    ): void {
        const log = this.createBaseLog(
            LogLevel.INFO,
            LogCategory.PERFORMANCE,
            `Performance: ${operation}`,
            metadata
        );
        log.duration = duration;
        log.metrics = metrics;
        this.emit(log);
    }

    /**
     * Log de request HTTP
     */
    httpRequest(
        method: string,
        path: string,
        statusCode: number,
        duration: number,
        metadata?: Record<string, any>
    ): void {
        const log = this.createBaseLog(
            statusCode >= 500 ? LogLevel.ERROR : statusCode >= 400 ? LogLevel.WARNING : LogLevel.INFO,
            LogCategory.API,
            `HTTP ${method} ${path} - ${statusCode}`,
            metadata
        );
        log.method = method;
        log.path = path;
        log.statusCode = statusCode;
        log.duration = duration;
        this.emit(log);
    }

    /**
     * Log de operación de base de datos
     */
    database(
        operation: string,
        table: string,
        duration: number,
        success: boolean,
        metadata?: Record<string, any>
    ): void {
        const log = this.createBaseLog(
            success ? LogLevel.DEBUG : LogLevel.ERROR,
            LogCategory.DATABASE,
            `DB ${operation} on ${table}`,
            metadata
        );
        log.duration = duration;
        log.metrics = { dbQueryTime: duration };
        this.emit(log);
    }

    /**
     * Log de cotización (evento de negocio crítico)
     */
    cotizacion(
        action: string,
        cotizacionId: number,
        metadata?: Record<string, any>
    ): void {
        const log = this.createBaseLog(
            LogLevel.NOTICE,
            LogCategory.COTIZACION,
            `Cotización ${action}`,
            metadata
        );
        log.businessData = { cotizacionId };
        this.emit(log);
    }
}
