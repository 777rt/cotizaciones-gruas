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
    DRAFT = 'draft',
    ENVIADA = 'enviada',
    REVISION_INTERNA = 'revision_interna',
    APROBACION_GERENCIAL = 'aprobacion_gerencial',
    CLIENTE_REVISANDO = 'cliente_revisando',
    ACEPTADA = 'aceptada',
    CERRADA = 'cerrada',
    PERDIDA = 'perdida'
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

    @Column({ unique: true })
    numero: number;

    // Relaciones
    @Column({ name: 'cliente_id', insert: false, update: false })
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

    @Column({ name: 'creado_por_id', insert: false, update: false })
    creado_por_id: number;

    @Column({ name: 'aprobado_por_id', nullable: true, insert: false, update: false })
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
        default: EstadoCotizacion.DRAFT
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
