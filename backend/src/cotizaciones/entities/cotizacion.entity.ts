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


export enum EstadoCotizacion {
    BORRADOR = 'borrador',
    PENDIENTE = 'pendiente',
    REVISION = 'revision',
    APROBADA = 'aprobada',
    RECHAZADA = 'rechazada',
    CONVERTIDA = 'convertida',
    VENCIDA = 'vencida'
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

    @OneToMany('CotizacionComentario', 'cotizacion')
    comentarios: any[];

    @OneToMany('CotizacionHistorial', 'cotizacion')
    historial: any[];

    @OneToMany('CotizacionVersion', 'cotizacion')
    versiones: any[];

    @OneToMany('CotizacionDocumento', 'cotizacion')
    documentos: any[];
}
