import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Cotizacion } from '../../../cotizaciones/entities/cotizacion.entity';
import { User } from '../../users/user.entity';

export enum TipoOrdenTrabajo {
    ENTREGA = 'entrega', // Movilización / Albarán Salida
    MONTAJE = 'montaje',
    DESMONTAJE = 'desmontaje',
    RETIRO = 'retiro',
    MANTENCION = 'mantencion'
}

export enum EstadoOrden {
    PENDIENTE = 'pendiente',
    EN_PROCESO = 'en_proceso',
    COMPLETADA = 'completada',
    CANCELADA = 'cancelada'
}

@Entity('ordenes_trabajo')
export class OrdenTrabajo {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    codigo: string; // OT-2025-0001

    @Column({ type: 'varchar', length: 20 })
    tipo: TipoOrdenTrabajo;

    @ManyToOne(() => Cotizacion)
    @JoinColumn({ name: 'cotizacion_id' })
    cotizacion: Cotizacion;

    @Column({ name: 'cotizacion_id', nullable: true })
    cotizacion_id: number;

    // Detalles Logísticos
    @Column({ type: 'date', nullable: true })
    fecha_programada: Date;

    @Column({ type: 'text', nullable: true })
    direccion_origen: string; // Bodega

    @Column({ type: 'text', nullable: true })
    direccion_destino: string; // Obra

    @Column({ type: 'text', nullable: true })
    instrucciones: string; // Notas para operador/chofer

    // Estado referencial
    @Column({ type: 'varchar', length: 20, default: EstadoOrden.PENDIENTE })
    estado: EstadoOrden;

    // Auditoría
    @CreateDateColumn()
    created_at: Date;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'creado_por_id' })
    creador: User;

    @Column({ name: 'creado_por_id', nullable: true })
    creado_por_id: number;
}
