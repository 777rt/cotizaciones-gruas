/**
 * Tipos de Eventos de Negocio para Sistema de Cotizaciones B2B
 * 
 * Define eventos críticos que requieren trazabilidad forense completa.
 * Cada evento representa una acción de negocio que debe ser auditable
 * y reconstruible para compliance y análisis financiero.
 */

/**
 * Eventos de Cotización (QUOTE_*)
 * Ciclo de vida completo de una cotización
 */
export enum QuoteEventType {
    // Creación y cálculo
    QUOTE_CALC_REQUEST = 'QUOTE_CALC_REQUEST',           // Solicitud de cálculo de cotización
    QUOTE_CALC_SUCCESS = 'QUOTE_CALC_SUCCESS',           // Cálculo exitoso
    QUOTE_CALC_FAILURE = 'QUOTE_CALC_FAILURE',           // Fallo en cálculo
    QUOTE_CREATED = 'QUOTE_CREATED',                     // Cotización creada
    QUOTE_UPDATED = 'QUOTE_UPDATED',                     // Cotización actualizada
    QUOTE_DELETED = 'QUOTE_DELETED',                     // Cotización eliminada

    // Workflow y aprobaciones
    QUOTE_SUBMITTED = 'QUOTE_SUBMITTED',                 // Enviada para aprobación
    QUOTE_APPROVED = 'QUOTE_APPROVED',                   // Aprobada
    QUOTE_REJECTED = 'QUOTE_REJECTED',                   // Rechazada
    QUOTE_REVISION_REQUESTED = 'QUOTE_REVISION_REQUESTED', // Revisión solicitada

    // Versionamiento
    QUOTE_VERSION_CREATED = 'QUOTE_VERSION_CREATED',     // Nueva versión creada
    QUOTE_BRANCH_CREATED = 'QUOTE_BRANCH_CREATED',       // Nueva rama creada

    // Conversión y cierre
    QUOTE_CONVERTED_TO_ORDER = 'QUOTE_CONVERTED_TO_ORDER', // Convertida a orden
    QUOTE_EXPIRED = 'QUOTE_EXPIRED',                     // Expirada
    QUOTE_CANCELLED = 'QUOTE_CANCELLED',                 // Cancelada
}

/**
 * Eventos de Tarifa (TARIFF_*)
 * Sincronización y aplicación de tarifas LTL
 */
export enum TariffEventType {
    TARIFF_SYNC_REQUEST = 'TARIFF_SYNC_REQUEST',         // Solicitud de sincronización
    TARIFF_SYNC_SUCCESS = 'TARIFF_SYNC_SUCCESS',         // Sincronización exitosa
    TARIFF_SYNC_FAILURE = 'TARIFF_SYNC_FAILURE',         // Fallo en sincronización
    TARIFF_APPLIED = 'TARIFF_APPLIED',                   // Tarifa aplicada a cotización
    TARIFF_VERSION_CHANGED = 'TARIFF_VERSION_CHANGED',   // Cambio de versión de tarifa
    TARIFF_OVERRIDE = 'TARIFF_OVERRIDE',                 // Tarifa sobreescrita manualmente
    TARIFF_VALIDATION_FAILED = 'TARIFF_VALIDATION_FAILED', // Validación de tarifa fallida
}

/**
 * Eventos de Cliente (CLIENT_*)
 * Gestión de clientes y crédito
 */
export enum ClientEventType {
    CLIENT_CREATED = 'CLIENT_CREATED',                   // Cliente creado
    CLIENT_UPDATED = 'CLIENT_UPDATED',                   // Cliente actualizado
    CLIENT_DELETED = 'CLIENT_DELETED',                   // Cliente eliminado
    CLIENT_CREDIT_CHECK = 'CLIENT_CREDIT_CHECK',         // Verificación de crédito
    CLIENT_CREDIT_APPROVED = 'CLIENT_CREDIT_APPROVED',   // Crédito aprobado
    CLIENT_CREDIT_DENIED = 'CLIENT_CREDIT_DENIED',       // Crédito denegado
    CLIENT_STATUS_CHANGED = 'CLIENT_STATUS_CHANGED',     // Cambio de estado
}

/**
 * Eventos de Equipo (EQUIPMENT_*)
 * Gestión de equipos y disponibilidad
 */
export enum EquipmentEventType {
    EQUIPMENT_CREATED = 'EQUIPMENT_CREATED',             // Equipo creado
    EQUIPMENT_UPDATED = 'EQUIPMENT_UPDATED',             // Equipo actualizado
    EQUIPMENT_DELETED = 'EQUIPMENT_DELETED',             // Equipo eliminado
    EQUIPMENT_ASSIGNED = 'EQUIPMENT_ASSIGNED',           // Equipo asignado
    EQUIPMENT_RELEASED = 'EQUIPMENT_RELEASED',           // Equipo liberado
    EQUIPMENT_MAINTENANCE = 'EQUIPMENT_MAINTENANCE',     // Equipo en mantenimiento
    EQUIPMENT_AVAILABILITY_CHECK = 'EQUIPMENT_AVAILABILITY_CHECK', // Verificación de disponibilidad
}

/**
 * Eventos de Integración (INTEGRATION_*)
 * Integraciones con sistemas externos (ERP, CRM, etc.)
 */
export enum IntegrationEventType {
    INTEGRATION_REQUEST = 'INTEGRATION_REQUEST',         // Solicitud a sistema externo
    INTEGRATION_SUCCESS = 'INTEGRATION_SUCCESS',         // Integración exitosa
    INTEGRATION_FAILURE = 'INTEGRATION_FAILURE',         // Fallo en integración
    INTEGRATION_TIMEOUT = 'INTEGRATION_TIMEOUT',         // Timeout en integración
    INTEGRATION_RETRY = 'INTEGRATION_RETRY',             // Reintento de integración
}

/**
 * Eventos de Seguridad (SECURITY_*)
 * Eventos de seguridad y auditoría
 */
export enum SecurityEventType {
    SECURITY_LOGIN_SUCCESS = 'SECURITY_LOGIN_SUCCESS',   // Login exitoso
    SECURITY_LOGIN_FAILED = 'SECURITY_LOGIN_FAILED',     // Login fallido
    SECURITY_LOGOUT = 'SECURITY_LOGOUT',                 // Logout
    SECURITY_ACCESS_DENIED = 'SECURITY_ACCESS_DENIED',   // Acceso denegado
    SECURITY_PERMISSION_CHANGED = 'SECURITY_PERMISSION_CHANGED', // Cambio de permisos
    SECURITY_SUSPICIOUS_ACTIVITY = 'SECURITY_SUSPICIOUS_ACTIVITY', // Actividad sospechosa
}

/**
 * Eventos de Sistema (SYSTEM_*)
 * Eventos técnicos del sistema
 */
export enum SystemEventType {
    SYSTEM_STARTUP = 'SYSTEM_STARTUP',                   // Sistema iniciado
    SYSTEM_SHUTDOWN = 'SYSTEM_SHUTDOWN',                 // Sistema detenido
    SYSTEM_ERROR = 'SYSTEM_ERROR',                       // Error del sistema
    SYSTEM_HEALTH_CHECK = 'SYSTEM_HEALTH_CHECK',         // Health check
    SYSTEM_BACKUP = 'SYSTEM_BACKUP',                     // Backup realizado
    SYSTEM_MIGRATION = 'SYSTEM_MIGRATION',               // Migración ejecutada
}

/**
 * Tipo unificado de eventos de negocio
 */
export type BusinessEventType =
    | QuoteEventType
    | TariffEventType
    | ClientEventType
    | EquipmentEventType
    | IntegrationEventType
    | SecurityEventType
    | SystemEventType;

/**
 * Estructura de Log Estructurado JSON para Cotizaciones B2B
 * 
 * Esta estructura cumple con los requisitos de logging estructurado
 * para sistemas críticos de cotización, garantizando:
 * 
 * 1. Trazabilidad forense completa
 * 2. Campos indexables (sin necesidad de regex)
 * 3. Trazabilidad financiera
 * 4. Compliance y auditoría
 */
export interface StructuredBusinessLog {
    // ==========================================
    // CAMPOS OBLIGATORIOS - IDENTIFICACIÓN
    // ==========================================

    /**
     * Timestamp ISO 8601 con zona horaria
     * Ejemplo: "2025-12-19T08:14:45.123-03:00"
     */
    timestamp: string;

    /**
     * Nombre del servicio que genera el log
     * Ejemplo: "cotizaciones-gruas-backend"
     */
    service: string;

    /**
     * Nivel de severidad según RFC 5424
     * emergency | alert | critical | error | warning | notice | info | debug
     */
    severity: string;

    /**
     * Identificador de traza distribuida (UUID v4)
     * CRÍTICO para correlación de eventos
     */
    trace_id: string;

    /**
     * Identificador del span actual (UUID v4)
     * Para jerarquía de operaciones
     */
    span_id?: string;

    /**
     * Identificador del span padre (UUID v4)
     * Para reconstruir jerarquía de llamadas
     */
    parent_span_id?: string;

    // ==========================================
    // CAMPOS OBLIGATORIOS - NEGOCIO
    // ==========================================

    /**
     * Tipo de evento de negocio
     * Ejemplo: "QUOTE_CALC_REQUEST", "TARIFF_SYNC_FAILURE"
     */
    event_type: BusinessEventType;

    /**
     * Mensaje descriptivo del evento
     * Debe ser claro y accionable
     */
    message: string;

    // ==========================================
    // CAMPOS DE CONTEXTO - USUARIO
    // ==========================================

    /**
     * ID del usuario que ejecuta la acción
     */
    user_id?: number;

    /**
     * Nombre del usuario
     */
    user_name?: string;

    /**
     * Rol del usuario
     */
    user_role?: string;

    /**
     * Dirección IP del cliente
     * CRÍTICO para auditoría de seguridad
     */
    ip_address?: string;

    /**
     * User Agent del cliente
     */
    user_agent?: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - COTIZACIÓN
    // ==========================================

    /**
     * ID de la cotización
     * CRÍTICO para trazabilidad financiera
     */
    quote_id?: number;

    /**
     * Número de cotización (formato de negocio)
     * Ejemplo: "COT-2025-00123"
     */
    quote_number?: string;

    /**
     * Versión de la cotización
     */
    quote_version?: number;

    /**
     * Estado de la cotización
     */
    quote_status?: string;

    /**
     * Monto total de la cotización
     * CRÍTICO para trazabilidad financiera
     */
    quote_amount?: number;

    /**
     * Moneda de la cotización
     */
    quote_currency?: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - TARIFA
    // ==========================================

    /**
     * ID de la versión de tarifa utilizada
     * CRÍTICO para auditoría de cálculos
     */
    tariff_version_id?: number;

    /**
     * Nombre/código de la tarifa
     */
    tariff_code?: string;

    /**
     * Fecha de vigencia de la tarifa
     */
    tariff_effective_date?: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - CLIENTE
    // ==========================================

    /**
     * ID del cliente
     */
    client_id?: number;

    /**
     * RUT del cliente
     */
    client_rut?: string;

    /**
     * Nombre del cliente
     */
    client_name?: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - EQUIPO
    // ==========================================

    /**
     * ID del equipo
     */
    equipment_id?: number;

    /**
     * Código/serie del equipo
     */
    equipment_code?: string;

    /**
     * Tipo de equipo
     */
    equipment_type?: string;

    // ==========================================
    // CAMPOS TÉCNICOS - RENDIMIENTO
    // ==========================================

    /**
     * Duración de la operación en milisegundos
     */
    duration_ms?: number;

    /**
     * Método HTTP (GET, POST, PUT, DELETE)
     */
    http_method?: string;

    /**
     * Path del endpoint HTTP
     */
    http_path?: string;

    /**
     * Código de estado HTTP
     */
    http_status_code?: number;

    // ==========================================
    // CAMPOS TÉCNICOS - ERROR
    // ==========================================

    /**
     * Nombre del error
     */
    error_name?: string;

    /**
     * Mensaje del error
     */
    error_message?: string;

    /**
     * Código del error
     */
    error_code?: string;

    /**
     * Stack trace del error
     */
    error_stack?: string;

    // ==========================================
    // CAMPOS ADICIONALES
    // ==========================================

    /**
     * Metadatos adicionales (JSON)
     * Para información específica del contexto
     */
    metadata?: Record<string, any>;

    /**
     * Datos de negocio adicionales (JSON)
     * Para información específica de la operación
     */
    business_data?: Record<string, any>;

    /**
     * Métricas de rendimiento (JSON)
     * cpuUsage, memoryUsage, dbQueryTime, etc.
     */
    metrics?: {
        cpu_usage?: number;
        memory_usage_mb?: number;
        db_query_time_ms?: number;
        external_api_time_ms?: number;
        [key: string]: any;
    };
}

/**
 * Helper para crear logs estructurados de negocio
 */
export class BusinessLogBuilder {
    private log: Partial<StructuredBusinessLog> = {};

    constructor(eventType: BusinessEventType, message: string) {
        this.log.event_type = eventType;
        this.log.message = message;
        this.log.timestamp = new Date().toISOString();
    }

    withQuote(quoteId: number, quoteNumber?: string, version?: number): this {
        this.log.quote_id = quoteId;
        this.log.quote_number = quoteNumber;
        this.log.quote_version = version;
        return this;
    }

    withTariff(tariffVersionId: number, tariffCode?: string): this {
        this.log.tariff_version_id = tariffVersionId;
        this.log.tariff_code = tariffCode;
        return this;
    }

    withClient(clientId: number, clientRut?: string, clientName?: string): this {
        this.log.client_id = clientId;
        this.log.client_rut = clientRut;
        this.log.client_name = clientName;
        return this;
    }

    withEquipment(equipmentId: number, equipmentCode?: string): this {
        this.log.equipment_id = equipmentId;
        this.log.equipment_code = equipmentCode;
        return this;
    }

    withAmount(amount: number, currency: string = 'CLP'): this {
        this.log.quote_amount = amount;
        this.log.quote_currency = currency;
        return this;
    }

    withError(error: Error): this {
        this.log.error_name = error.name;
        this.log.error_message = error.message;
        this.log.error_stack = error.stack;
        this.log.error_code = (error as any).code;
        return this;
    }

    withDuration(durationMs: number): this {
        this.log.duration_ms = durationMs;
        return this;
    }

    withMetadata(metadata: Record<string, any>): this {
        this.log.metadata = { ...this.log.metadata, ...metadata };
        return this;
    }

    build(): Partial<StructuredBusinessLog> {
        return this.log;
    }
}
