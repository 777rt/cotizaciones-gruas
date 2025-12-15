import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Equipo } from '../../equipos/entities/equipo.entity';
import { User } from '../../users/user.entity';
import { OrdenTrabajo } from './orden-trabajo.entity';

@Entity('registros_horas')
export class RegistroHoras {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Equipo)
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({ name: 'equipo_id' })
    equipoId: number;

    @ManyToOne(() => OrdenTrabajo)
    @JoinColumn({ name: 'orden_trabajo_id' })
    ordenTrabajo: OrdenTrabajo;

    @Column({ name: 'orden_trabajo_id', nullable: true })
    ordenTrabajoId: number;

    @Column({ type: 'date' })
    fecha: Date;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    horometro_inicial: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    horometro_final: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, generatedType: 'STORED', asExpression: 'horometro_final - horometro_inicial' })
    horas_trabajadas: number;

    @Column({ type: 'text', nullable: true })
    observaciones: string;

    // Auditoría
    @CreateDateColumn()
    created_at: Date;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'reportado_por_id' })
    reportadoPor: User;

    @Column({ name: 'reportado_por_id' })
    reportadoPorId: number;
}
