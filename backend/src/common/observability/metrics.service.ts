import { Injectable } from '@nestjs/common';
import { TraceContextManager } from './trace-context';

/**
 * Métricas de Rendimiento del Sistema
 * 
 * Segundo pilar de la observabilidad: Métricas
 * Complementa los logs estructurados con datos cuantitativos de rendimiento
 */

export interface PerformanceMetrics {
    // Métricas de tiempo
    duration: number;
    startTime: string;
    endTime: string;

    // Métricas de recursos
    cpuUsage?: number;
    memoryUsage?: number;

    // Métricas de operación
    operationName: string;
    success: boolean;

    // Contexto de trazabilidad
    traceId: string;
    spanId?: string;
}

export interface DatabaseMetrics {
    queryTime: number;
    queryType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
    tableName: string;
    rowsAffected?: number;
    success: boolean;
    traceId: string;
}

export interface BusinessMetrics {
    // Métricas de cotización
    cotizacionesCreadas?: number;
    cotizacionesAprobadas?: number;
    cotizacionesRechazadas?: number;
    tiempoPromedioCotizacion?: number;

    // Métricas de clientes
    clientesActivos?: number;
    clientesNuevos?: number;

    // Métricas de equipos
    equiposDisponibles?: number;
    equiposEnUso?: number;

    // Métricas financieras
    valorTotalCotizaciones?: number;
    valorPromedioCotizacion?: number;

    timestamp: string;
}

/**
 * Servicio de Métricas
 * 
 * Recolecta y agrega métricas de rendimiento y negocio para análisis de SLA
 * y detección de anomalías en sistemas B2B críticos.
 */
@Injectable()
export class MetricsService {
    private performanceMetrics: PerformanceMetrics[] = [];
    private databaseMetrics: DatabaseMetrics[] = [];
    private businessMetrics: BusinessMetrics[] = [];

    /**
     * Registra una métrica de rendimiento
     */
    recordPerformance(metrics: PerformanceMetrics): void {
        this.performanceMetrics.push(metrics);

        // En producción, enviar a sistema de métricas (Prometheus, Datadog, etc.)
        // this.sendToMetricsBackend(metrics);
    }

    /**
     * Registra una métrica de base de datos
     */
    recordDatabase(metrics: DatabaseMetrics): void {
        this.databaseMetrics.push(metrics);
    }

    /**
     * Registra métricas de negocio
     */
    recordBusiness(metrics: Partial<BusinessMetrics>): void {
        this.businessMetrics.push({
            ...metrics,
            timestamp: new Date().toISOString(),
        } as BusinessMetrics);
    }

    /**
     * Mide el tiempo de ejecución de una operación
     */
    async measureOperation<T>(
        operationName: string,
        operation: () => Promise<T>
    ): Promise<T> {
        const startTime = Date.now();
        const startTimeISO = new Date().toISOString();
        const traceId = TraceContextManager.getTraceId();
        const spanId = TraceContextManager.getSpanId();

        let success = false;
        let result: T;

        try {
            result = await operation();
            success = true;
            return result;
        } catch (error) {
            success = false;
            throw error;
        } finally {
            const duration = Date.now() - startTime;
            const endTimeISO = new Date().toISOString();

            this.recordPerformance({
                duration,
                startTime: startTimeISO,
                endTime: endTimeISO,
                operationName,
                success,
                traceId,
                spanId,
                cpuUsage: this.getCpuUsage(),
                memoryUsage: this.getMemoryUsage(),
            });
        }
    }

    /**
     * Obtiene métricas agregadas de rendimiento
     */
    getPerformanceStats(operationName?: string): {
        count: number;
        avgDuration: number;
        minDuration: number;
        maxDuration: number;
        successRate: number;
    } {
        const metrics = operationName
            ? this.performanceMetrics.filter(m => m.operationName === operationName)
            : this.performanceMetrics;

        if (metrics.length === 0) {
            return {
                count: 0,
                avgDuration: 0,
                minDuration: 0,
                maxDuration: 0,
                successRate: 0,
            };
        }

        const durations = metrics.map(m => m.duration);
        const successCount = metrics.filter(m => m.success).length;

        return {
            count: metrics.length,
            avgDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
            minDuration: Math.min(...durations),
            maxDuration: Math.max(...durations),
            successRate: (successCount / metrics.length) * 100,
        };
    }

    /**
     * Obtiene métricas de base de datos
     */
    getDatabaseStats(tableName?: string): {
        count: number;
        avgQueryTime: number;
        slowQueries: number;
    } {
        const metrics = tableName
            ? this.databaseMetrics.filter(m => m.tableName === tableName)
            : this.databaseMetrics;

        if (metrics.length === 0) {
            return { count: 0, avgQueryTime: 0, slowQueries: 0 };
        }

        const queryTimes = metrics.map(m => m.queryTime);
        const slowQueries = metrics.filter(m => m.queryTime > 100).length;

        return {
            count: metrics.length,
            avgQueryTime: queryTimes.reduce((a, b) => a + b, 0) / queryTimes.length,
            slowQueries,
        };
    }

    /**
     * Limpia métricas antiguas (para evitar memory leaks)
     * En producción, esto se manejaría con un sistema de métricas externo
     */
    clearOldMetrics(olderThanMinutes: number = 60): void {
        const cutoffTime = Date.now() - olderThanMinutes * 60 * 1000;

        this.performanceMetrics = this.performanceMetrics.filter(
            m => new Date(m.startTime).getTime() > cutoffTime
        );

        this.businessMetrics = this.businessMetrics.filter(
            m => new Date(m.timestamp).getTime() > cutoffTime
        );
    }

    /**
     * Obtiene uso de CPU (simplificado)
     */
    private getCpuUsage(): number {
        const usage = process.cpuUsage();
        return (usage.user + usage.system) / 1000000; // Convertir a segundos
    }

    /**
     * Obtiene uso de memoria
     */
    private getMemoryUsage(): number {
        const usage = process.memoryUsage();
        return usage.heapUsed / 1024 / 1024; // Convertir a MB
    }

    /**
     * Exporta todas las métricas para análisis
     */
    exportMetrics(): {
        performance: PerformanceMetrics[];
        database: DatabaseMetrics[];
        business: BusinessMetrics[];
    } {
        return {
            performance: this.performanceMetrics,
            database: this.databaseMetrics,
            business: this.businessMetrics,
        };
    }
}
