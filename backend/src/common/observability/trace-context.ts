import { AsyncLocalStorage } from 'async_hooks';
import { v4 as uuidv4 } from 'uuid';

/**
 * Contexto de Trazabilidad Distribuida
 * 
 * Implementa el patrón de Async Local Storage para mantener el contexto
 * de trazabilidad a través de toda la cadena de ejecución asíncrona.
 * 
 * Este contexto es fundamental para la observabilidad en sistemas B2B críticos,
 * permitiendo correlacionar eventos a través de múltiples servicios y capas.
 */

export interface TraceContext {
    /** ID único de la traza distribuida - persiste a través de todos los servicios */
    traceId: string;

    /** ID del span actual - representa una operación específica dentro de la traza */
    spanId: string;

    /** ID del span padre - permite reconstruir la jerarquía de llamadas */
    parentSpanId?: string;

    /** Timestamp de inicio de la traza (ISO 8601) */
    startTime: string;

    /** Usuario que inició la operación */
    userId?: number;

    /** Nombre del usuario */
    userName?: string;

    /** Rol del usuario */
    userRole?: string;

    /** IP del cliente */
    clientIp?: string;

    /** User Agent del cliente */
    userAgent?: string;

    /** Tipo de operación de negocio */
    operationType?: 'cotizacion' | 'cliente' | 'equipo' | 'usuario' | 'sistema';

    /** ID del recurso de negocio (ej: ID de cotización) */
    resourceId?: number | string;

    /** Metadatos adicionales del contexto */
    metadata?: Record<string, any>;
}

/**
 * Almacenamiento local asíncrono para el contexto de trazabilidad
 * Permite mantener el contexto a través de callbacks, promises y async/await
 */
const asyncLocalStorage = new AsyncLocalStorage<TraceContext>();

/**
 * Servicio de Gestión de Contexto de Trazabilidad
 */
export class TraceContextManager {
    /**
     * Obtiene el contexto actual de trazabilidad
     */
    static getContext(): TraceContext | undefined {
        return asyncLocalStorage.getStore();
    }

    /**
     * Obtiene el trace ID actual o genera uno nuevo si no existe
     */
    static getTraceId(): string {
        const context = this.getContext();
        return context?.traceId || this.generateTraceId();
    }

    /**
     * Obtiene el span ID actual
     */
    static getSpanId(): string | undefined {
        return this.getContext()?.spanId;
    }

    /**
     * Genera un nuevo trace ID único
     * Formato: UUID v4 para garantizar unicidad global
     */
    static generateTraceId(): string {
        return uuidv4();
    }

    /**
     * Genera un nuevo span ID único
     */
    static generateSpanId(): string {
        return uuidv4();
    }

    /**
     * Crea un nuevo contexto de trazabilidad
     */
    static createContext(partial?: Partial<TraceContext>): TraceContext {
        const existingContext = this.getContext();

        return {
            traceId: partial?.traceId || existingContext?.traceId || this.generateTraceId(),
            spanId: this.generateSpanId(),
            parentSpanId: existingContext?.spanId,
            startTime: new Date().toISOString(),
            userId: partial?.userId || existingContext?.userId,
            userName: partial?.userName || existingContext?.userName,
            userRole: partial?.userRole || existingContext?.userRole,
            clientIp: partial?.clientIp || existingContext?.clientIp,
            userAgent: partial?.userAgent || existingContext?.userAgent,
            operationType: partial?.operationType || existingContext?.operationType,
            resourceId: partial?.resourceId || existingContext?.resourceId,
            metadata: {
                ...existingContext?.metadata,
                ...partial?.metadata,
            },
        };
    }

    /**
     * Ejecuta una función dentro de un nuevo contexto de trazabilidad
     * 
     * @param context Contexto de trazabilidad (parcial o completo)
     * @param fn Función a ejecutar
     * @returns Resultado de la función
     */
    static async runWithContext<T>(
        context: Partial<TraceContext>,
        fn: () => Promise<T> | T
    ): Promise<T> {
        const fullContext = this.createContext(context);
        return asyncLocalStorage.run(fullContext, fn);
    }

    /**
     * Crea un span hijo dentro del contexto actual
     * Útil para operaciones anidadas que requieren su propia trazabilidad
     */
    static async runChildSpan<T>(
        spanName: string,
        metadata: Record<string, any>,
        fn: () => Promise<T> | T
    ): Promise<T> {
        const parentContext = this.getContext();

        const childContext: Partial<TraceContext> = {
            traceId: parentContext?.traceId || this.generateTraceId(),
            spanId: this.generateSpanId(),
            parentSpanId: parentContext?.spanId,
            metadata: {
                ...parentContext?.metadata,
                spanName,
                ...metadata,
            },
        };

        return asyncLocalStorage.run(
            this.createContext(childContext),
            fn
        );
    }

    /**
     * Actualiza el contexto actual con nuevos valores
     */
    static updateContext(updates: Partial<TraceContext>): void {
        const currentContext = this.getContext();
        if (currentContext) {
            Object.assign(currentContext, updates);
        }
    }

    /**
     * Enriquece el contexto con información del usuario
     */
    static setUserContext(userId: number, userName: string, userRole: string): void {
        this.updateContext({ userId, userName, userRole });
    }

    /**
     * Enriquece el contexto con información de la operación de negocio
     */
    static setBusinessContext(
        operationType: TraceContext['operationType'],
        resourceId: number | string
    ): void {
        this.updateContext({ operationType, resourceId });
    }

    /**
     * Añade metadata al contexto actual
     */
    static addMetadata(key: string, value: any): void {
        const context = this.getContext();
        if (context) {
            context.metadata = context.metadata || {};
            context.metadata[key] = value;
        }
    }

    /**
     * Obtiene el contexto serializado para propagación HTTP
     * Retorna headers que deben ser incluidos en requests salientes
     */
    static getTracePropagationHeaders(): Record<string, string> {
        const context = this.getContext();
        if (!context) {
            return {};
        }

        return {
            'X-Trace-Id': context.traceId,
            'X-Span-Id': context.spanId,
            'X-Parent-Span-Id': context.parentSpanId || '',
            'X-User-Id': context.userId?.toString() || '',
        };
    }

    /**
     * Extrae el contexto de trazabilidad desde headers HTTP
     * Permite continuar la traza desde requests entrantes
     */
    static extractContextFromHeaders(headers: Record<string, string | string[]>): Partial<TraceContext> {
        const getHeader = (key: string): string | undefined => {
            const value = headers[key.toLowerCase()];
            return Array.isArray(value) ? value[0] : value;
        };

        return {
            traceId: getHeader('x-trace-id'),
            parentSpanId: getHeader('x-span-id'),
            userId: getHeader('x-user-id') ? parseInt(getHeader('x-user-id')!) : undefined,
        };
    }
}
