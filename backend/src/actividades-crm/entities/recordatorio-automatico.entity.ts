import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';
import { Equipo } from '../../modules/equipos/entities/equipo.entity';

@Entity('recordatorios_automaticos')
export class RecordatorioAutomatico {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({
        type: 'enum',
        enum: ['vencimiento_cotizacion', 'seguimiento_comercial', 'fin_arriendo', 'mantenimiento_programado', 'pago_pendiente']
    })
    tipo: 'vencimiento_cotizacion' | 'seguimiento_comercial' | 'fin_arriendo' | 'mantenimiento_programado' | 'pago_pendiente';

    @Column({ length: 255 })
    mensaje: string;

    @Column({ type: 'datetime' })
    fechaRecordatorio: Date;

    @Column({
        type: 'enum',
        enum: ['baja', 'media', 'alta', 'urgente'],
        default: 'media'
    })
    prioridad: 'baja' | 'media' | 'alta' | 'urgente';

    @Column({ type: 'boolean', default: false })
    leido: boolean;

    @Column({ type: 'datetime', nullable: true })
    fechaLeido: Date;

    // Relaciones opcionales
    @Column({ nullable: true })
    cotizacionId: number;

    @ManyToOne(() => Cotizacion, { nullable: true })
    @JoinColumn({ name: 'cotizacionId' })
    cotizacion: Cotizacion;

    @Column({ nullable: true })
    equipoId: number;

    @ManyToOne(() => Equipo, { nullable: true })
    @JoinColumn({ name: 'equipoId' })
    equipo: Equipo;

    @Column({ type: 'json', nullable: true })
    metadata: any;

    @CreateDateColumn()
    createdAt: Date;
}
