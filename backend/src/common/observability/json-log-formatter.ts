import { Injectable } from '@nestjs/common';
import { TraceContextManager } from './trace-context';
import {
    StructuredBusinessLog,
    BusinessEventType,
    BusinessLogBuilder
} from './business-events';
import { LogLevel } from './observability-logger';

/**
 * Formateador JSON para Logs Estructurados
 * 
 * Genera logs en formato JSON estandarizado para sistemas B2B críticos.
 * Garantiza que todos los logs tengan campos indexables y sean
 * fácilmente procesables por sistemas de agregación (ELK, Datadog, etc.)
 * 
 * Beneficios del formato JSON:
 * 1. Campos indexables (sin necesidad de regex)
 * 2. Búsqueda eficiente en sistemas de logs
 * 3. Análisis automatizado
 * 4. Integración con herramientas de observabilidad
 */
@Injectable()
export class JsonLogFormatter {
    private readonly serviceName: string;

    constructor(serviceName: string = 'cotizaciones-gruas-backend') {
        this.serviceName = serviceName;
    }

    /**
     * Formatea un log de negocio en JSON estructurado
     */
    formatBusinessLog(
        eventType: BusinessEventType,
        severity: LogLevel,
        message: string,
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        const context = TraceContextManager.getContext();

        const log: StructuredBusinessLog = {
            // Campos obligatorios
            timestamp: new Date().toISOString(),
            service: this.serviceName,
            severity: severity,
            trace_id: TraceContextManager.getTraceId(),
            span_id: context?.spanId,
            parent_span_id: context?.parentSpanId,
            event_type: eventType,
            message: message,

            // Contexto de usuario
            user_id: context?.userId,
            user_name: context?.userName,
            user_role: context?.userRole,
            ip_address: context?.clientIp,
            user_agent: context?.userAgent,

            // Datos adicionales
            ...additionalData,
        };

        // Remover campos undefined para JSON más limpio
        return JSON.stringify(this.removeUndefined(log));
    }

    /**
     * Formatea un log de cotización (evento crítico de negocio)
     */
    formatQuoteLog(
        eventType: BusinessEventType,
        severity: LogLevel,
        message: string,
        quoteData: {
            quoteId: number;
            quoteNumber?: string;
            version?: number;
            status?: string;
            amount?: number;
            currency?: string;
            clientId?: number;
            tariffVersionId?: number;
        },
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        return this.formatBusinessLog(
            eventType,
            severity,
            message,
            {
                quote_id: quoteData.quoteId,
                quote_number: quoteData.quoteNumber,
                quote_version: quoteData.version,
                quote_status: quoteData.status,
                quote_amount: quoteData.amount,
                quote_currency: quoteData.currency || 'CLP',
                client_id: quoteData.clientId,
                tariff_version_id: quoteData.tariffVersionId,
                ...additionalData,
            }
        );
    }

    /**
     * Formatea un log de tarifa (sincronización y aplicación)
     */
    formatTariffLog(
        eventType: BusinessEventType,
        severity: LogLevel,
        message: string,
        tariffData: {
            tariffVersionId: number;
            tariffCode?: string;
            effectiveDate?: string;
            quoteId?: number;
        },
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        return this.formatBusinessLog(
            eventType,
            severity,
            message,
            {
                tariff_version_id: tariffData.tariffVersionId,
                tariff_code: tariffData.tariffCode,
                tariff_effective_date: tariffData.effectiveDate,
                quote_id: tariffData.quoteId,
                ...additionalData,
            }
        );
    }

    /**
     * Formatea un log de cliente
     */
    formatClientLog(
        eventType: BusinessEventType,
        severity: LogLevel,
        message: string,
        clientData: {
            clientId: number;
            clientRut?: string;
            clientName?: string;
        },
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        return this.formatBusinessLog(
            eventType,
            severity,
            message,
            {
                client_id: clientData.clientId,
                client_rut: clientData.clientRut,
                client_name: clientData.clientName,
                ...additionalData,
            }
        );
    }

    /**
     * Formatea un log de equipo
     */
    formatEquipmentLog(
        eventType: BusinessEventType,
        severity: LogLevel,
        message: string,
        equipmentData: {
            equipmentId: number;
            equipmentCode?: string;
            equipmentType?: string;
        },
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        return this.formatBusinessLog(
            eventType,
            severity,
            message,
            {
                equipment_id: equipmentData.equipmentId,
                equipment_code: equipmentData.equipmentCode,
                equipment_type: equipmentData.equipmentType,
                ...additionalData,
            }
        );
    }

    /**
     * Formatea un log de error con contexto completo
     */
    formatErrorLog(
        eventType: BusinessEventType,
        message: string,
        error: Error,
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        return this.formatBusinessLog(
            eventType,
            LogLevel.ERROR,
            message,
            {
                error_name: error.name,
                error_message: error.message,
                error_stack: error.stack,
                error_code: (error as any).code,
                ...additionalData,
            }
        );
    }

    /**
     * Formatea un log de rendimiento con métricas
     */
    formatPerformanceLog(
        eventType: BusinessEventType,
        message: string,
        durationMs: number,
        metrics?: {
            cpu_usage?: number;
            memory_usage_mb?: number;
            db_query_time_ms?: number;
            external_api_time_ms?: number;
        },
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        const severity = durationMs > 1000 ? LogLevel.WARNING : LogLevel.INFO;

        return this.formatBusinessLog(
            eventType,
            severity,
            message,
            {
                duration_ms: durationMs,
                metrics: metrics,
                ...additionalData,
            }
        );
    }

    /**
     * Formatea un log de HTTP request
     */
    formatHttpLog(
        eventType: BusinessEventType,
        method: string,
        path: string,
        statusCode: number,
        durationMs: number,
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        const severity = statusCode >= 500
            ? LogLevel.ERROR
            : statusCode >= 400
                ? LogLevel.WARNING
                : LogLevel.INFO;

        return this.formatBusinessLog(
            eventType,
            severity,
            `HTTP ${method} ${path} - ${statusCode}`,
            {
                http_method: method,
                http_path: path,
                http_status_code: statusCode,
                duration_ms: durationMs,
                ...additionalData,
            }
        );
    }

    /**
     * Formatea un log de integración con sistema externo
     */
    formatIntegrationLog(
        eventType: BusinessEventType,
        severity: LogLevel,
        message: string,
        integrationData: {
            systemName: string;
            operation: string;
            durationMs?: number;
            success: boolean;
        },
        additionalData?: Partial<StructuredBusinessLog>
    ): string {
        return this.formatBusinessLog(
            eventType,
            severity,
            message,
            {
                duration_ms: integrationData.durationMs,
                business_data: {
                    integration_system: integrationData.systemName,
                    integration_operation: integrationData.operation,
                    integration_success: integrationData.success,
                },
                ...additionalData,
            }
        );
    }

    /**
     * Parsea un log JSON a objeto
     * Útil para testing y análisis
     */
    parseLog(jsonLog: string): StructuredBusinessLog {
        return JSON.parse(jsonLog);
    }

    /**
     * Valida que un log tenga todos los campos obligatorios
     */
    validateLog(log: Partial<StructuredBusinessLog>): boolean {
        const requiredFields: (keyof StructuredBusinessLog)[] = [
            'timestamp',
            'service',
            'severity',
            'trace_id',
            'event_type',
            'message',
        ];

        return requiredFields.every(field => log[field] !== undefined);
    }

    /**
     * Remueve campos undefined del objeto para JSON más limpio
     */
    private removeUndefined(obj: any): any {
        return Object.fromEntries(
            Object.entries(obj).filter(([_, v]) => v !== undefined)
        );
    }

    /**
     * Formatea múltiples logs en formato NDJSON (Newline Delimited JSON)
     * Útil para batch processing y exportación
     */
    formatBatch(logs: Partial<StructuredBusinessLog>[]): string {
        return logs
            .map(log => JSON.stringify(this.removeUndefined(log)))
            .join('\n');
    }

    /**
     * Crea un log builder para construcción fluida
     */
    createBuilder(eventType: BusinessEventType, message: string): BusinessLogBuilder {
        return new BusinessLogBuilder(eventType, message);
    }
}

/**
 * Singleton global del formateador
 */
export const jsonLogFormatter = new JsonLogFormatter();
