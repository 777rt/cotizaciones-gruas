import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index
} from 'typeorm';
import { User } from '../../modules/users/user.entity';
import { Client } from '../../modules/clients/entities/client.entity';
import { CotizacionHistorial } from './cotizacion-historial.entity';
import { CotizacionVersion } from './cotizacion-version.entity';
import { CotizacionComentario } from './cotizacion-comentario.entity';
import { CotizacionArchivo } from './cotizacion-archivo.entity';


export enum EstadoCotizacion {
    BORRADOR = 'borrador', // Etapa 0: Comercial crea
    EN_EVALUACION = 'en_evaluacion', // Etapa 1: Pasa a Técnica
    OBSERVADA = 'observada', // Técnica devuelve a Comercial
    VALIDADA_TECNICA = 'validada_tecnica', // Técnica aprueba (v1.0)
    GENERADA = 'generada', // Etapa 2: Comercial pone precios (v2.0)
    NEGOCIACION = 'negociacion', // Cliente pide cambios
    APROBADA = 'aprobada', // Cierre ganado
    RECHAZADA = 'rechazada', // Cierre perdido
    VENCIDA = 'vencida' // Timeout
}

@Entity('cotizaciones')
@Index(['codigo'])
@Index(['estado'])
@Index(['cliente_id'])
@Index(['creado_por_id'])
export class Cotizacion {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true, length: 50 })
    codigo: string;

    @Column() // Removed unique: true to allow multiple versions of same deal
    numero: number;

    @Column({ default: 1 })
    version: number;

    @Column({ name: 'cliente_id', nullable: true })
    cliente_id: number;

    @Column({ name: 'obra_id', nullable: true })
    obra_id: number;

    @Column({ type: 'text', nullable: true })
    direccion_obra: string;

    @Column({ length: 200, nullable: true })
    contacto_nombre: string;

    @Column({ length: 50, nullable: true })
    contacto_fono: string;

    @Column({ length: 100, nullable: true })
    contacto_email: string;

    @Column({ length: 100, nullable: true })
    tiempo_estimado_arriendo: string;

    @Column({ name: 'creado_por_id', nullable: true })
    creado_por_id: number;

    @Column({ name: 'aprobado_por_id', nullable: true })
    aprobado_por_id: number;

    // Fechas
    @Column({ type: 'date' })
    fecha_emision: Date;

    @Column({ type: 'date' })
    fecha_vigencia: Date;

    @Column({ type: 'timestamp', nullable: true })
    fecha_aprobacion: Date;

    // Estado
    @Column({
        type: 'enum',
        enum: EstadoCotizacion,
        default: EstadoCotizacion.BORRADOR
    })
    estado: EstadoCotizacion;

    // Montos
    @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
    subtotal: number;

    @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
    total: number;

    @Column({ type: 'decimal', precision: 5, scale: 2, default: 19 })
    iva: number;

    @Column({ default: true })
    requiere_factura: boolean;

    // Precios
    @Column({ default: false })
    precios_bloqueados: boolean;

    @Column({ type: 'timestamp', nullable: true })
    fecha_bloqueo_precios: Date;

    // Términos
    @Column({ default: 30 })
    validez_dias: number;

    @Column({ type: 'text', nullable: true })
    forma_pago: string;

    @Column({ length: 200, nullable: true })
    plazo_entrega: string;

    @Column({ length: 200, nullable: true })
    garantia: string;

    @Column({ type: 'text', nullable: true })
    condiciones_adicionales: string;

    @Column({ type: 'text', nullable: true })
    observaciones: string;

    // Metadata
    @Column({ length: 100, nullable: true })
    etiqueta_interna: string;

    @Column({ length: 200, nullable: true })
    responsable_firma: string;

    @Column({ type: 'text', nullable: true })
    notas: string;

    // --- II.3 Resumen Financiero Comercial y Legal ---
    @Column({ name: 'moneda', type: 'varchar', length: 10, default: 'CLP' })
    moneda: string; // CLP, UF, USD

    @Column({ type: 'boolean', default: false })
    revision_precios: boolean; // Si la tarifa puede ser revisada

    @Column({ type: 'text', nullable: true })
    clausula_responsabilidad: string; // Para daños/pérdida (100% valor equipo)

    @Column({ type: 'date', nullable: true })
    fecha_vencimiento_inspeccion_oca: Date; // Compliance fecha vencimiento OCA

    // 5.3 Mecanismos de Incumplimiento
    @Column({ type: 'text', nullable: true })
    clausula_penalizaciones: string;

    @Column({ type: 'text', nullable: true })
    clausula_sustitucion: string;

    @Column({ type: 'text', nullable: true })
    requerimientos: string;

    // --- CAMPOS TÉCNICOS DEL EQUIPO COTIZADO ---
    @Column({ type: 'varchar', length: 100, nullable: true })
    tipo_grua: string; // Tipo de grúa (ej: Grúa Torre, Grúa Móvil)

    @Column({ type: 'varchar', length: 150, nullable: true })
    modelo_grua: string; // Modelo específico (ej: JASO JT-5013)

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    capacidad_grua: number; // Capacidad en toneladas

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    altura_maxima: number; // Altura máxima en metros

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    alcance_maximo: number; // Alcance máximo en metros

    // Requerimientos de operación
    @Column({ type: 'varchar', length: 100, nullable: true })
    alimentacion: string; // Tipo de alimentación eléctrica (ej: 220/380V trifásico)

    @Column({ type: 'varchar', length: 50, nullable: true })
    tipo_combustible: string; // Tipo de combustible (Diésel, Eléctrico, Híbrido)

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    potencia_nominal: number; // Potencia nominal en kW o HP

    @Column({ type: 'varchar', length: 200, nullable: true })
    espacio_montaje: string; // Requerimientos de espacio (zapata, empotrada, etc)

    @Column({ type: 'int', nullable: true })
    anio_fabricacion: number; // Año de fabricación del equipo

    @Column({ type: 'int', nullable: true })
    antiguedad_equipo: number; // Antigüedad en años

    // Implementos y certificaciones
    @Column({ type: 'text', nullable: true })
    implementos_adicionales: string; // Ejes, contrapesos, accesorios adicionales

    @Column({ type: 'text', nullable: true })
    certificados_tecnicos: string; // Certificados técnicos que acompañan al equipo

    // --- INFORMACIÓN LOGÍSTICA Y OPERATIVA ---
    // Transporte al sitio
    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    transporte_costo: number; // Costo del transporte al sitio

    @Column({ type: 'varchar', length: 100, nullable: true })
    transporte_plazo: string; // Plazo estimado de transporte

    @Column({ type: 'text', nullable: true })
    transporte_detalle: string; // Detalles del transporte (tarifas por tramo, recargos, etc)

    @Column({ type: 'boolean', default: false })
    transporte_regreso_incluido: boolean; // Si incluye transporte de regreso

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    transporte_recargo_finde: number; // Recargo porcentual fin de semana

    // Montaje y desmontaje
    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    montaje_costo: number; // Costo del montaje

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    desmontaje_costo: number; // Costo del desmontaje

    @Column({ type: 'varchar', length: 100, nullable: true })
    montaje_tiempo_estimado: string; // Tiempo estimado de montaje (ej: 2 días)

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    montaje_altura_base: number; // Altura base incluida en el precio (metros)

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    montaje_recargo_altura: number; // Recargo por metro adicional

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    montaje_recargo_finde: number; // Recargo porcentual fin de semana

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    viaticos_cuadrilla: number; // Viáticos de la cuadrilla de montaje

    @Column({ type: 'int', nullable: true })
    viaticos_dias: number; // Días de viáticos

    // Operador
    @Column({ type: 'boolean', default: false })
    incluye_operador: boolean; // Si el arriendo incluye operador

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    operador_tarifa_diaria: number; // Tarifa diaria del operador

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    operador_tarifa_mensual: number; // Tarifa mensual del operador

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    operador_hora_extra_lv: number; // Tarifa hora extra lunes a viernes

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    operador_hora_extra_finde: number; // Tarifa hora extra fin de semana/festivos

    @Column({ type: 'text', nullable: true })
    operador_observaciones: string; // Observaciones sobre el operador (documentos, certificados)

    // Combustible y energía
    @Column({ type: 'boolean', default: false })
    combustible_incluido: boolean; // Si el combustible está incluido

    @Column({ type: 'text', nullable: true })
    combustible_observaciones: string; // Observaciones sobre combustible (entrega seca, responsabilidad cliente, etc)

    @Column({ type: 'boolean', default: false })
    energia_incluida: boolean; // Si la energía eléctrica está incluida

    // --- DESGLOSE DE COSTOS (TARIFAS Y CARGOS ADICIONALES) ---
    // Tarifas base
    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    tarifa_diaria: number; // Tarifa base diaria

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    tarifa_semanal: number; // Tarifa base semanal

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    tarifa_mensual: number; // Tarifa base mensual

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    descuento_semanal: number; // Descuento semanal %

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    descuento_mensual: number; // Descuento mensual %

    // Horas extras y recargos
    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    hora_extra_lv: number; // Hora extra Lines-Viernes

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    hora_extra_sabado: number; // Hora extra Sábado

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    hora_extra_domingo_festivo: number; // Hora extra Domingo/Festivo

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    tarifa_sabado_manana: number; // Tarifa Sábado 8-14h

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    recargo_nocturno: number; // Recargo nocturno %

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    recargo_festivo: number; // Recargo festivo %

    // Seguros obligatorios
    @Column({ type: 'boolean', default: true })
    seguro_equipo_incluido: boolean; // Seguro equipo incluido

    @Column({ type: 'boolean', default: true })
    seguro_operador_incluido: boolean; // Seguro operador incluido

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    seguro_responsabilidad_civil: number; // Costo seguro RC

    @Column({ type: 'text', nullable: true })
    seguro_observaciones: string; // Observaciones seguros

    // Combustible y energía (Costos adicionales)
    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    combustible_costo_estimado: number; // Costo estimado combustible

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    combustible_consumo_diario: number; // Consumo diario (litros)

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    generador_electrico_costo: number; // Costo alq. generador

    // Imprevistos y variaciones
    @Column({ type: 'boolean', default: false })
    permite_reajuste_tarifa: boolean; // Reajuste por inflación

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    recargo_altura_extra: number; // % Recargo altura extra

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    metros_altura_extra: number; // Cada cuántos metros aplica

    @Column({ type: 'text', nullable: true })
    clausula_reajuste: string; // Cláusula reajuste texto

    @Column({ type: 'text', nullable: true })
    @Column({ type: 'text', nullable: true })
    otros_cargos: string; // Otros cargos adicionales

    // --- DATOS DE FACTURACIÓN Y LEGALES ---
    // Proveedor (Snapshot)
    @Column({ type: 'varchar', length: 150, nullable: true })
    proveedor_razon_social: string;

    @Column({ type: 'varchar', length: 20, nullable: true })
    proveedor_rut: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    proveedor_giro: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    proveedor_direccion: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    proveedor_telefono: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    proveedor_email: string;

    // Cliente (Snapshot) - Para congelar datos en la cotización
    @Column({ type: 'varchar', length: 20, nullable: true })
    cliente_rut: string;

    @Column({ type: 'varchar', length: 150, nullable: true })
    cliente_razon_social: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    cliente_giro: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    cliente_direccion: string;

    @Column({ type: 'varchar', length: 150, nullable: true })
    cliente_contacto_nombre: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    cliente_contacto_email: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    cliente_contacto_fono: string;

    // Facturación y Pagos
    @Column({ type: 'boolean', default: false })
    valores_incluyen_iva: boolean;

    @Column({ type: 'text', nullable: true })
    cuenta_bancaria_datos: string;

    @Column({ type: 'text', nullable: true })
    condiciones_pago_detalle: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    orden_compra_cliente: string;

    // Legales
    @Column({ type: 'text', nullable: true })
    clausula_arbitraje: string;

    @Column({ type: 'text', nullable: true })
    clausula_fuerza_mayor: string;

    @Column({ type: 'varchar', length: 200, nullable: true })
    vigencia_texto: string;

    // --- SEGURIDAD Y RESPONSABILIDADES ---
    // Certificaciones
    @Column({ type: 'boolean', default: true })
    certificacion_maquina_vigente: boolean;

    @Column({ type: 'boolean', default: false })
    plan_montaje_incluido: boolean;

    @Column({ type: 'boolean', default: false })
    revision_estructural_terreno: boolean;

    @Column({ type: 'text', nullable: true })
    certificaciones_adicionales: string;

    // Responsabilidades Proveedor
    @Column({ type: 'boolean', default: true })
    resp_mantencion_preventiva: boolean;

    @Column({ type: 'boolean', default: true })
    resp_repuestos_desgaste: boolean;

    @Column({ type: 'boolean', default: true })
    resp_operador_haberes: boolean;

    // Responsabilidades Cliente
    @Column({ type: 'boolean', default: true })
    resp_combustible_abastecimiento: boolean;

    @Column({ type: 'boolean', default: true })
    resp_permisos_obra: boolean;

    @Column({ type: 'boolean', default: false })
    resp_entrega_epp: boolean;

    @Column({ type: 'boolean', default: true })
    resp_examenes_induccion: boolean;

    // Condiciones de Seguridad
    @Column({ type: 'text', nullable: true })
    exigencias_prevencion_riesgos: string;

    @Column({ type: 'text', nullable: true })
    condiciones_entrega_segura: string;

    // --- FORMALIZACIÓN ---
    @Column({ type: 'varchar', length: 100, default: 'Santiago' })
    lugar_emision: string;

    // Aceptación Cliente
    @Column({ type: 'varchar', length: 150, nullable: true })
    firma_cliente_nombre: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    firma_cliente_cargo: string;

    @Column({ type: 'date', nullable: true })
    firma_cliente_fecha: Date;

    @Column({ type: 'varchar', length: 20, nullable: true })
    firma_cliente_rut: string;

    @Column({ type: 'text', nullable: true })
    firma_cliente_comentario: string;

    // Firma Proveedor
    @Column({ type: 'varchar', length: 150, nullable: true })
    firma_proveedor_nombre: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    firma_proveedor_cargo: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    firma_proveedor_imagen_url: string;

    // Auditoría
    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @Column({ type: 'timestamp', nullable: true })
    deleted_at: Date;

    // Relaciones TypeORM
    @ManyToOne(() => Client)
    @JoinColumn({ name: 'cliente_id' })
    cliente: Client;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'creado_por_id' })
    creador: User;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'aprobado_por_id' })
    aprobador: User;

    @OneToMany('CotizacionItem', 'cotizacion')
    items: any[];

    @OneToMany(() => CotizacionComentario, comentario => comentario.cotizacion)
    comentarios: CotizacionComentario[];

    @OneToMany(() => CotizacionHistorial, historial => historial.cotizacion)
    historial: CotizacionHistorial[];

    @OneToMany(() => CotizacionVersion, version => version.cotizacion)
    versiones: CotizacionVersion[];

    @OneToMany('CotizacionDocumento', 'cotizacion')
    documentos: any[];

    @OneToMany(() => CotizacionArchivo, archivo => archivo.cotizacion)
    archivos: CotizacionArchivo[];
}

