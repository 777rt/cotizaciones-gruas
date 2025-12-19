import { Injectable } from '@nestjs/common';
import { ObservabilityLogger, LogCategory, LogLevel } from '../observability/observability-logger';
import { LoggingModule } from '../observability/dynamic-logging.service';

/**
 * Umbrales de latencia (SLA)
 */
export const LatencyThresholds = {
    API_RESPONSE: {
        EXCELLENT: 200,      // < 200ms - Excelente
        GOOD: 500,          // < 500ms - Bueno
        ACCEPTABLE: 1000,   // < 1000ms - Aceptable
        POOR: 2000,         // < 2000ms - Pobre
        CRITICAL: 5000,     // > 5000ms - Crítico
    },
    PRICING_CALCULATION: {
        EXCELLENT: 100,
        GOOD: 300,
        ACCEPTABLE: 500,
        POOR: 1000,
        CRITICAL: 2000,
    },
    ERP_SYNC: {
        EXCELLENT: 500,
        GOOD: 1000,
        ACCEPTABLE: 2000,
        POOR: 5000,
        CRITICAL: 10000,
    },
    DATABASE_QUERY: {
        EXCELLENT: 50,
        GOOD: 100,
        ACCEPTABLE: 200,
        POOR: 500,
        CRITICAL: 1000,
    },
};

/**
 * Tipos de eventos de rendimiento
 */
export enum PerformanceEventType {
    // API Response
    API_RESPONSE_MEASURED = 'API_RESPONSE_MEASURED',
    API_RESPONSE_SLOW = 'API_RESPONSE_SLOW',
    API_RESPONSE_CRITICAL = 'API_RESPONSE_CRITICAL',

    // Pricing Calculation
    PRICING_CALC_MEASURED = 'PRICING_CALC_MEASURED',
    PRICING_CALC_SLOW = 'PRICING_CALC_SLOW',
    PRICING_CALC_CRITICAL = 'PRICING_CALC_CRITICAL',

    // ERP Sync
    ERP_SYNC_MEASURED = 'ERP_SYNC_MEASURED',
    ERP_SYNC_SLOW = 'ERP_SYNC_SLOW',
    ERP_SYNC_CRITICAL = 'ERP_SYNC_CRITICAL',
    ERP_SYNC_FAILURE = 'ERP_SYNC_FAILURE',
    ERP_CONNECTION_ERROR = 'ERP_CONNECTION_ERROR',
    ERP_CREDENTIAL_ERROR = 'ERP_CREDENTIAL_ERROR',
    ERP_TIMEOUT = 'ERP_TIMEOUT',

    // Database
    DB_QUERY_MEASURED = 'DB_QUERY_MEASURED',
    DB_QUERY_SLOW = 'DB_QUERY_SLOW',
    DB_QUERY_CRITICAL = 'DB_QUERY_CRITICAL',

    // Alertas predictivas
    LATENCY_TREND_WARNING = 'LATENCY_TREND_WARNING',
    LATENCY_SPIKE_DETECTED = 'LATENCY_SPIKE_DETECTED',
    PERFORMANCE_DEGRADATION = 'PERFORMANCE_DEGRADATION',
}

/**
 * Severidad de latencia
 */
export enum LatencySeverity {
    EXCELLENT = 'excellent',
    GOOD = 'good',
    ACCEPTABLE = 'acceptable',
    POOR = 'poor',
    CRITICAL = 'critical',
}

/**
 * Métricas de rendimiento de API
 */
export interface ApiPerformanceMetrics {
    endpoint: string;
    method: string;
    statusCode: number;
    responseTime: number;
    timestamp: Date;

    // Contexto de negocio
    quoteId?: number;
    clientRut?: string;

    // Breakdown de tiempo
    breakdown?: {
        databaseTime?: number;
        pricingTime?: number;
        erpSyncTime?: number;
        otherTime?: number;
    };
}

/**
 * Métricas de sincronización ERP
 */
export interface ErpSyncMetrics {
    operation: string;
    erpSystem: string;
    duration: number;
    success: boolean;
    timestamp: Date;

    // Detalles de error (si aplica)
    error?: {
        type: string;
        message: string;
        code?: string;
        isConnectionError?: boolean;
        isCredentialError?: boolean;
        isTimeout?: boolean;
    };

    // Contexto
    tariffVersionId?: number;
    recordsProcessed?: number;
}

/**
 * Análisis de tendencia de latencia
 */
export interface LatencyTrendAnalysis {
    metric: string;
    currentAvg: number;
    previousAvg: number;
    percentageChange: number;
    trend: 'improving' | 'stable' | 'degrading';
    prediction: {
        willExceedThreshold: boolean;
        estimatedTimeToThreshold?: number;  // en minutos
        recommendedAction?: string;
    };
}

/**
 * Logger especializado para Rendimiento y Latencia
 * 
 * Monitorea tiempos de respuesta, detecta degradación de rendimiento
 * y genera alertas predictivas antes de que el servicio falle.
 */
@Injectable()
export class PerformanceLogger {
    private readonly logger: ObservabilityLogger;

    // Buffers para análisis de tendencia
    private apiLatencyBuffer: number[] = [];
    private pricingLatencyBuffer: number[] = [];
    private erpSyncLatencyBuffer: number[] = [];

    private readonly BUFFER_SIZE = 100;

    constructor() {
        this.logger = new ObservabilityLogger(
            'performance-monitor',
            LoggingModule.OBSERVABILITY
        );
    }

    /**
     * Log de rendimiento de API
     */
    logApiPerformance(metrics: ApiPerformanceMetrics): void {
        const severity = this.calculateLatencySeverity(
            metrics.responseTime,
            LatencyThresholds.API_RESPONSE
        );

        // Agregar a buffer para análisis de tendencia
        this.addToBuffer(this.apiLatencyBuffer, metrics.responseTime);

        const logLevel = this.getLogLevelForSeverity(severity);
        const eventType = this.getEventTypeForSeverity(
            severity,
            'API_RESPONSE'
        );

        this.logger.log(
            logLevel,
            `API ${metrics.method} ${metrics.endpoint}: ${metrics.responseTime}ms (${severity})`,
            LogCategory.PERFORMANCE,
            {
                eventType,
                performance: {
                    endpoint: metrics.endpoint,
                    method: metrics.method,
                    statusCode: metrics.statusCode,
                    response_time_ms: metrics.responseTime,
                    severity,
                    withinSLA: severity !== LatencySeverity.CRITICAL && severity !== LatencySeverity.POOR,
                },
                breakdown: metrics.breakdown,
                business: {
                    quoteId: metrics.quoteId,
                    clientRut: metrics.clientRut,
                },
                sla: {
                    excellent: LatencyThresholds.API_RESPONSE.EXCELLENT,
                    good: LatencyThresholds.API_RESPONSE.GOOD,
                    acceptable: LatencyThresholds.API_RESPONSE.ACCEPTABLE,
                    poor: LatencyThresholds.API_RESPONSE.POOR,
                    critical: LatencyThresholds.API_RESPONSE.CRITICAL,
                },
            }
        );

        // Alerta si es crítico
        if (severity === LatencySeverity.CRITICAL) {
            this.logCriticalLatency('API', metrics.endpoint, metrics.responseTime);
        }
    }

    /**
     * Log de rendimiento de cálculo de precio
     */
    logPricingPerformance(
        quoteId: number,
        duration: number,
        rulesEvaluated: number
    ): void {
        const severity = this.calculateLatencySeverity(
            duration,
            LatencyThresholds.PRICING_CALCULATION
        );

        this.addToBuffer(this.pricingLatencyBuffer, duration);

        const logLevel = this.getLogLevelForSeverity(severity);
        const eventType = this.getEventTypeForSeverity(
            severity,
            'PRICING_CALC'
        );

        this.logger.log(
            logLevel,
            `Cálculo de precio para cotización #${quoteId}: ${duration}ms (${severity})`,
            LogCategory.PERFORMANCE,
            {
                eventType,
                quoteId,
                performance: {
                    calculation_latency_ms: duration,
                    rules_evaluated: rulesEvaluated,
                    avg_rule_time_ms: duration / rulesEvaluated,
                    severity,
                    withinSLA: severity !== LatencySeverity.CRITICAL && severity !== LatencySeverity.POOR,
                },
                sla: {
                    excellent: LatencyThresholds.PRICING_CALCULATION.EXCELLENT,
                    good: LatencyThresholds.PRICING_CALCULATION.GOOD,
                    acceptable: LatencyThresholds.PRICING_CALCULATION.ACCEPTABLE,
                    poor: LatencyThresholds.PRICING_CALCULATION.POOR,
                    critical: LatencyThresholds.PRICING_CALCULATION.CRITICAL,
                },
            }
        );

        if (severity === LatencySeverity.CRITICAL) {
            this.logCriticalLatency('Pricing', `Quote #${quoteId}`, duration);
        }
    }

    /**
     * Log de sincronización con ERP
     * 
     * CRÍTICO: Fallos en sincronización son equivalentes a fallo del servicio
     */
    logErpSync(metrics: ErpSyncMetrics): void {
        if (!metrics.success) {
            // FALLO CRÍTICO en sincronización
            this.logErpSyncFailure(metrics);
            return;
        }

        const severity = this.calculateLatencySeverity(
            metrics.duration,
            LatencyThresholds.ERP_SYNC
        );

        this.addToBuffer(this.erpSyncLatencyBuffer, metrics.duration);

        const logLevel = this.getLogLevelForSeverity(severity);
        const eventType = this.getEventTypeForSeverity(
            severity,
            'ERP_SYNC'
        );

        this.logger.log(
            logLevel,
            `Sincronización ERP ${metrics.erpSystem} - ${metrics.operation}: ${metrics.duration}ms (${severity})`,
            LogCategory.INTEGRATION,
            {
                eventType,
                integration: {
                    erpSystem: metrics.erpSystem,
                    operation: metrics.operation,
                    duration_ms: metrics.duration,
                    success: true,
                    recordsProcessed: metrics.recordsProcessed,
                    severity,
                },
                tariffVersionId: metrics.tariffVersionId,
                sla: {
                    excellent: LatencyThresholds.ERP_SYNC.EXCELLENT,
                    good: LatencyThresholds.ERP_SYNC.GOOD,
                    acceptable: LatencyThresholds.ERP_SYNC.ACCEPTABLE,
                    poor: LatencyThresholds.ERP_SYNC.POOR,
                    critical: LatencyThresholds.ERP_SYNC.CRITICAL,
                },
            }
        );

        if (severity === LatencySeverity.CRITICAL) {
            this.logCriticalLatency('ERP Sync', metrics.operation, metrics.duration);
        }
    }

    /**
     * Log de fallo en sincronización ERP
     * 
     * MÁXIMA SEVERIDAD: Equivalente a fallo crítico del servicio
     */
    private logErpSyncFailure(metrics: ErpSyncMetrics): void {
        const error = metrics.error!;

        // Determinar tipo de error
        let eventType = PerformanceEventType.ERP_SYNC_FAILURE;
        if (error.isConnectionError) {
            eventType = PerformanceEventType.ERP_CONNECTION_ERROR;
        } else if (error.isCredentialError) {
            eventType = PerformanceEventType.ERP_CREDENTIAL_ERROR;
        } else if (error.isTimeout) {
            eventType = PerformanceEventType.ERP_TIMEOUT;
        }

        this.logger.critical(
            `FALLO CRÍTICO en sincronización ERP ${metrics.erpSystem}: ${error.message}`,
            LogCategory.INTEGRATION,
            {
                eventType,
                severity: 'CRITICAL',
                integration: {
                    erpSystem: metrics.erpSystem,
                    operation: metrics.operation,
                    duration_ms: metrics.duration,
                    success: false,
                },
                error: {
                    type: error.type,
                    message: error.message,
                    code: error.code,
                    isConnectionError: error.isConnectionError,
                    isCredentialError: error.isCredentialError,
                    isTimeout: error.isTimeout,
                },
                impact: {
                    severity: 'CRITICAL',
                    description: 'Tarifa cotizada podría ser inexacta o no disponible',
                    equivalentTo: 'SERVICE_UNAVAILABLE',
                    requiresImmediateAction: true,
                },
                recommendation: this.getErpErrorRecommendation(error),
            }
        );
    }

    /**
     * Log de latencia crítica
     */
    private logCriticalLatency(
        component: string,
        operation: string,
        latency: number
    ): void {
        this.logger.alert(
            `⚠️ LATENCIA CRÍTICA en ${component} - ${operation}: ${latency}ms`,
            LogCategory.PERFORMANCE,
            {
                eventType: PerformanceEventType.API_RESPONSE_CRITICAL,
                component,
                operation,
                latency_ms: latency,
                severity: 'CRITICAL',
                impact: {
                    riskLevel: 'HIGH',
                    description: 'Alta probabilidad de abandono del cliente',
                    revenueRisk: true,
                },
                recommendation: 'Investigar causa raíz inmediatamente - riesgo de pérdida de ingresos',
            }
        );
    }

    /**
     * Análisis de tendencia de latencia (Predictivo)
     */
    logLatencyTrendAnalysis(metric: string, buffer: number[]): void {
        if (buffer.length < 20) return; // Necesitamos datos suficientes

        const recentAvg = this.calculateAverage(buffer.slice(-20));
        const previousAvg = this.calculateAverage(buffer.slice(-40, -20));
        const percentageChange = ((recentAvg - previousAvg) / previousAvg) * 100;

        let trend: 'improving' | 'stable' | 'degrading' = 'stable';
        if (percentageChange > 10) trend = 'degrading';
        if (percentageChange < -10) trend = 'improving';

        // Predicción
        const threshold = LatencyThresholds.API_RESPONSE.CRITICAL;
        const willExceedThreshold = recentAvg > threshold * 0.8; // 80% del umbral

        const analysis: LatencyTrendAnalysis = {
            metric,
            currentAvg: recentAvg,
            previousAvg,
            percentageChange,
            trend,
            prediction: {
                willExceedThreshold,
                estimatedTimeToThreshold: willExceedThreshold
                    ? this.estimateTimeToThreshold(buffer, threshold)
                    : undefined,
                recommendedAction: willExceedThreshold
                    ? 'Optimizar rendimiento antes de que se vuelva crítico'
                    : undefined,
            },
        };

        if (trend === 'degrading' || willExceedThreshold) {
            this.logger.warning(
                `Tendencia de degradación detectada en ${metric}`,
                LogCategory.PERFORMANCE,
                {
                    eventType: PerformanceEventType.LATENCY_TREND_WARNING,
                    metric,
                    trend: analysis,
                    alert: {
                        type: 'PREDICTIVE',
                        severity: willExceedThreshold ? 'HIGH' : 'MEDIUM',
                        message: willExceedThreshold
                            ? `Latencia se acerca al umbral crítico (${threshold}ms)`
                            : 'Degradación de rendimiento detectada',
                    },
                }
            );
        }
    }

    /**
     * Detecta picos de latencia
     */
    logLatencySpike(
        metric: string,
        currentLatency: number,
        avgLatency: number
    ): void {
        const spikePercentage = ((currentLatency - avgLatency) / avgLatency) * 100;

        if (spikePercentage > 200) { // Pico > 200%
            this.logger.warning(
                `Pico de latencia detectado en ${metric}: ${currentLatency}ms (${spikePercentage.toFixed(0)}% sobre promedio)`,
                LogCategory.PERFORMANCE,
                {
                    eventType: PerformanceEventType.LATENCY_SPIKE_DETECTED,
                    metric,
                    spike: {
                        current: currentLatency,
                        average: avgLatency,
                        percentage: spikePercentage,
                    },
                    alert: {
                        type: 'ANOMALY',
                        severity: 'HIGH',
                        requiresInvestigation: true,
                    },
                }
            );
        }
    }

    /**
     * Calcula severidad de latencia
     */
    private calculateLatencySeverity(
        latency: number,
        thresholds: typeof LatencyThresholds.API_RESPONSE
    ): LatencySeverity {
        if (latency < thresholds.EXCELLENT) return LatencySeverity.EXCELLENT;
        if (latency < thresholds.GOOD) return LatencySeverity.GOOD;
        if (latency < thresholds.ACCEPTABLE) return LatencySeverity.ACCEPTABLE;
        if (latency < thresholds.CRITICAL) return LatencySeverity.POOR;
        return LatencySeverity.CRITICAL;
    }

    /**
     * Obtiene nivel de log según severidad
     */
    private getLogLevelForSeverity(severity: LatencySeverity): LogLevel {
        switch (severity) {
            case LatencySeverity.EXCELLENT:
            case LatencySeverity.GOOD:
                return LogLevel.DEBUG;
            case LatencySeverity.ACCEPTABLE:
                return LogLevel.INFO;
            case LatencySeverity.POOR:
                return LogLevel.WARNING;
            case LatencySeverity.CRITICAL:
                return LogLevel.CRITICAL;
        }
    }

    /**
     * Obtiene tipo de evento según severidad
     */
    private getEventTypeForSeverity(
        severity: LatencySeverity,
        prefix: string
    ): PerformanceEventType {
        if (severity === LatencySeverity.CRITICAL) {
            return PerformanceEventType[`${prefix}_CRITICAL` as keyof typeof PerformanceEventType];
        }
        if (severity === LatencySeverity.POOR) {
            return PerformanceEventType[`${prefix}_SLOW` as keyof typeof PerformanceEventType];
        }
        return PerformanceEventType[`${prefix}_MEASURED` as keyof typeof PerformanceEventType];
    }

    /**
     * Obtiene recomendación según tipo de error ERP
     */
    private getErpErrorRecommendation(error: any): string {
        if (error.isConnectionError) {
            return 'Verificar conectividad de red con ERP - revisar firewall y VPN';
        }
        if (error.isCredentialError) {
            return 'Verificar credenciales de acceso al ERP - posible expiración de token';
        }
        if (error.isTimeout) {
            return 'Aumentar timeout o optimizar consulta al ERP';
        }
        return 'Revisar logs del ERP para identificar causa raíz';
    }

    /**
     * Agrega valor al buffer circular
     */
    private addToBuffer(buffer: number[], value: number): void {
        buffer.push(value);
        if (buffer.length > this.BUFFER_SIZE) {
            buffer.shift();
        }
    }

    /**
     * Calcula promedio
     */
    private calculateAverage(values: number[]): number {
        return values.reduce((sum, v) => sum + v, 0) / values.length;
    }

    /**
     * Estima tiempo hasta alcanzar umbral
     */
    private estimateTimeToThreshold(buffer: number[], threshold: number): number {
        const recentAvg = this.calculateAverage(buffer.slice(-10));
        const rate = (recentAvg - this.calculateAverage(buffer.slice(-20, -10))) / 10;

        if (rate <= 0) return Infinity;

        const timeToThreshold = (threshold - recentAvg) / rate;
        return Math.max(0, timeToThreshold);
    }
}

/**
 * Instancia singleton global
 */
export const performanceLogger = new PerformanceLogger();
