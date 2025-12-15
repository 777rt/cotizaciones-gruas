import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    Index
} from 'typeorm';
import { Cotizacion } from './cotizacion.entity';
import { Equipo } from '../../modules/equipos/entities/equipo.entity';

export enum TipoItem {
    EQUIPO = 'equipo',
    SERVICIO = 'servicio',
    PRODUCTO = 'producto',
    MANO_OBRA = 'mano_obra',
    OTRO = 'otro'
}

export enum TipoTarifa {
    VENTA = 'venta',
    RENTA_DIA = 'renta_dia',
    RENTA_SEMANA = 'renta_semana',
    RENTA_MES = 'renta_mes',
    SERVICIO = 'servicio',
    OTRO = 'otro'
}

@Entity('cotizacion_items')
@Index(['cotizacion_id'])
@Index(['equipo_id'])
export class CotizacionItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'cotizacion_id', insert: false, update: false })
    cotizacion_id: number;

    @Column({ name: 'equipo_id', nullable: true, insert: false, update: false })
    equipo_id: number;

    // Tipo
    @Column({
        type: 'enum',
        enum: TipoItem
    })
    tipo: TipoItem;

    @Column({
        type: 'enum',
        enum: TipoTarifa,
        nullable: true
    })
    tipo_tarifa: TipoTarifa;

    // Descripción
    @Column({ type: 'text' })
    descripcion: string;

    @Column({ type: 'text', nullable: true })
    especificaciones: string;

    // Cantidades y precios
    @Column({ type: 'decimal', precision: 10, scale: 2 })
    cantidad: number;

    @Column({ length: 50 })
    unidad: string;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    precio_unitario: number;

    @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
    descuento: number;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    subtotal: number;

    // Precios adicionales
    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    precio_base_original: number;

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    precio_lista_cliente: number;

    @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
    precio_minimo: number;

    @Column({ length: 255, nullable: true })
    motivo_ajuste: string;

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    margen_utilidad: number;

    @Column({ default: false })
    precio_bloqueado: boolean;

    // --- NUEVOS CAMPOS COST ENGINEERING ---
    @Column({ name: 'es_mensual', default: false })
    es_mensual: boolean; // True: Cargo recurrente (Arriendo), False: Cargo único (Montaje)

    @Column({ name: 'detalle_rentabilidad', type: 'text', nullable: true })
    detalle_rentabilidad: string; // JSON con snapshot del TCO al momento de cotizar


    @Column({ type: 'timestamp', nullable: true })
    fecha_bloqueo: Date;

    // Orden
    @Column({ default: 1 })
    orden: number;

    // Auditoría
    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    // Relaciones
    @ManyToOne(() => Cotizacion, cotizacion => cotizacion.items)
    @JoinColumn({ name: 'cotizacion_id' })
    cotizacion: Cotizacion;

    @ManyToOne(() => Equipo, { nullable: true })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;
}
