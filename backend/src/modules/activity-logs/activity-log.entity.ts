import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../users/user.entity';

export enum TipoAccion {
    LOGIN = 'login',
    LOGOUT = 'logout',
    CREAR = 'crear',
    ACTUALIZAR = 'actualizar',
    ELIMINAR = 'eliminar',
    LEER = 'leer',
    CAMBIO_ROL = 'cambio_rol',
    CAMBIO_ESTADO = 'cambio_estado',
    RESET_PASSWORD = 'reset_password',
    CAMBIO_PERFIL = 'cambio_perfil',
    ACCESO_DENEGADO = 'acceso_denegado',
    ERROR = 'error'
}

export enum ModuloSistema {
    USUARIOS = 'usuarios',
    CLIENTES = 'clientes',
    EQUIPOS = 'equipos',
    COTIZACIONES = 'cotizaciones',
    PROYECTOS = 'proyectos',
    NOTIFICACIONES = 'notificaciones',
    AUTENTICACION = 'autenticacion',
    SISTEMA = 'sistema'
}

/**
 * Niveles de severidad según RFC 5424 (Syslog Protocol)
 * Para observabilidad y análisis de criticidad
 */
export enum LogSeverity {
    EMERGENCY = 'emergency',  // Sistema inutilizable
    ALERT = 'alert',          // Acción inmediata requerida
    CRITICAL = 'critical',    // Condiciones críticas
    ERROR = 'error',          // Errores
    WARNING = 'warning',      // Advertencias
    NOTICE = 'notice',        // Normal pero significativo
    INFO = 'info',            // Informativo
    DEBUG = 'debug'           // Depuración
}

@Entity('activity_logs')
@Index(['usuarioId', 'fecha'])
@Index(['tipoAccion', 'fecha'])
@Index(['modulo', 'fecha'])
@Index(['traceId'])  // ← Índice para búsqueda por trace_id
@Index(['severity', 'fecha'])  // ← Índice para filtrar por severidad
export class ActivityLog {
    @PrimaryGeneratedColumn()
    id: number;

    // ==========================================
    // CAMPOS DE TRAZABILIDAD DISTRIBUIDA
    // ==========================================

    /**
     * Trace ID - Identificador único de la transacción distribuida
     * Permite correlacionar todos los eventos de una misma operación de negocio
     * CRÍTICO para reconstrucción forense de cotizaciones
     */
    @Column({ name: 'trace_id', nullable: true, length: 36 })
    traceId: string;

    /**
     * Span ID - Identificador de la operación específica
     * Permite identificar operaciones individuales dentro de una traza
     */
    @Column({ name: 'span_id', nullable: true, length: 36 })
    spanId: string;

    /**
     * Parent Span ID - Identificador del span padre
     * Permite reconstruir la jerarquía de llamadas
     */
    @Column({ name: 'parent_span_id', nullable: true, length: 36 })
    parentSpanId: string;

    /**
     * Nivel de severidad según RFC 5424
     * Permite filtrar y alertar según criticidad
     */
    @Column({
        type: 'enum',
        enum: LogSeverity,
        default: LogSeverity.INFO,
        nullable: true
    })
    severity: LogSeverity;

    // ==========================================
    // CAMPOS EXISTENTES
    // ==========================================

    @Column({ name: 'usuario_id', nullable: true })
    usuarioId: number;

    @ManyToOne(() => User, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'usuario_id' })
    usuario: User;

    // Tipo de acción realizada
    @Column({
        name: 'tipo_accion',
        type: 'enum',
        enum: TipoAccion,
        default: TipoAccion.LEER
    })
    tipoAccion: TipoAccion;

    // Descripción de la acción
    @Column()
    accion: string;

    // Módulo del sistema afectado
    @Column({
        type: 'enum',
        enum: ModuloSistema,
        nullable: true
    })
    modulo: ModuloSistema;

    // Detalles adicionales
    @Column({ type: 'text', nullable: true })
    detalles: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - EVENTOS ESTRUCTURADOS
    // ==========================================

    /**
     * Tipo de evento de negocio estructurado
     * Ejemplos: QUOTE_CALC_REQUEST, TARIFF_SYNC_FAILURE, CLIENT_CREDIT_CHECK
     * Permite filtrado eficiente sin regex
     */
    @Column({ name: 'event_type', length: 100, nullable: true })
    eventType: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - COTIZACIÓN
    // ==========================================

    /**
     * ID de la cotización
     * CRÍTICO para trazabilidad financiera
     */
    @Column({ name: 'quote_id', type: 'int', nullable: true })
    quoteId: number;

    /**
     * Número de cotización (formato de negocio)
     * Ejemplo: "COT-2025-00123"
     */
    @Column({ name: 'quote_number', length: 50, nullable: true })
    quoteNumber: string;

    /**
     * Versión de la cotización
     */
    @Column({ name: 'quote_version', type: 'int', nullable: true })
    quoteVersion: number;

    /**
     * Estado de la cotización
     */
    @Column({ name: 'quote_status', length: 50, nullable: true })
    quoteStatus: string;

    /**
     * Monto total de la cotización
     * CRÍTICO para trazabilidad financiera
     */
    @Column({ name: 'quote_amount', type: 'decimal', precision: 15, scale: 2, nullable: true })
    quoteAmount: number;

    /**
     * Moneda de la cotización
     */
    @Column({ name: 'quote_currency', length: 3, nullable: true, default: 'CLP' })
    quoteCurrency: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - TARIFA
    // ==========================================

    /**
     * ID de la versión de tarifa utilizada
     * CRÍTICO para auditoría de cálculos y compliance
     */
    @Column({ name: 'tariff_version_id', type: 'int', nullable: true })
    tariffVersionId: number;

    /**
     * Código de la tarifa aplicada
     */
    @Column({ name: 'tariff_code', length: 50, nullable: true })
    tariffCode: string;

    /**
     * Fecha de vigencia de la tarifa
     */
    @Column({ name: 'tariff_effective_date', type: 'date', nullable: true })
    tariffEffectiveDate: Date;

    // ==========================================
    // CAMPOS DE NEGOCIO - CLIENTE
    // ==========================================

    /**
     * ID del cliente (ya existe como recursoId, pero específico para logs de cliente)
     */
    @Column({ name: 'client_id', type: 'int', nullable: true })
    clientId: number;

    /**
     * RUT del cliente
     * CRÍTICO para trazabilidad legal y compliance
     */
    @Column({ name: 'client_rut', length: 20, nullable: true })
    clientRut: string;

    /**
     * Nombre del cliente
     */
    @Column({ name: 'client_name', length: 255, nullable: true })
    clientName: string;

    // ==========================================
    // CAMPOS DE NEGOCIO - EQUIPO
    // ==========================================

    /**
     * ID del equipo
     */
    @Column({ name: 'equipment_id', type: 'int', nullable: true })
    equipmentId: number;

    /**
     * Código/serie del equipo
     */
    @Column({ name: 'equipment_code', length: 50, nullable: true })
    equipmentCode: string;

    /**
     * Tipo de equipo
     */
    @Column({ name: 'equipment_type', length: 50, nullable: true })
    equipmentType: string;


    // ID del recurso afectado (ej: ID del usuario modificado)
    @Column({ name: 'recurso_id', nullable: true })
    recursoId: number;

    // Tipo de recurso (ej: 'User', 'Client', 'Equipment')
    @Column({ name: 'recurso_tipo', nullable: true })
    recursoTipo: string;

    // Datos antes del cambio (JSON)
    @Column({ type: 'json', nullable: true, name: 'datos_anteriores' })
    datosAnteriores: any;

    // Datos después del cambio (JSON)
    @Column({ type: 'json', nullable: true, name: 'datos_nuevos' })
    datosNuevos: any;

    // Información de contexto
    @Column({ name: 'ip_address', nullable: true })
    ipAddress: string;

    @Column({ name: 'user_agent', type: 'text', nullable: true })
    userAgent: string;


    // Metadatos adicionales
    @Column({ type: 'json', nullable: true })
    metadata: any;

    // Indica si fue exitoso o falló
    @Column({ default: true })
    exitoso: boolean;

    // Mensaje de error si falló
    @Column({ name: 'mensaje_error', type: 'text', nullable: true })
    mensajeError: string;

    // ==========================================
    // CAMPOS DE MÉTRICAS DE RENDIMIENTO
    // ==========================================

    /**
     * Duración de la operación en milisegundos
     * Permite análisis de SLA y detección de operaciones lentas
     */
    @Column({ type: 'int', nullable: true })
    duration: number;

    /**
     * Método HTTP (GET, POST, PUT, DELETE, etc.)
     * Para logs de requests HTTP
     */
    @Column({ length: 10, nullable: true })
    method: string;

    /**
     * Path del endpoint HTTP
     * Para logs de requests HTTP
     */
    @Column({ type: 'text', nullable: true })
    path: string;

    /**
     * Código de estado HTTP
     * Para logs de requests HTTP
     */
    @Column({ name: 'status_code', type: 'int', nullable: true })
    statusCode: number;

    /**
     * Métricas adicionales de rendimiento (JSON)
     * Puede incluir: cpuUsage, memoryUsage, dbQueryTime, externalApiTime
     */
    @Column({ type: 'json', nullable: true })
    metrics: any;

    @CreateDateColumn({ name: 'fecha' })
    fecha: Date;
}

