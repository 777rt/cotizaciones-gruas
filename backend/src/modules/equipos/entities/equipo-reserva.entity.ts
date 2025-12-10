import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { Equipo } from './equipo.entity';

export enum EstadoReserva {
    ACTIVA = 'ACTIVA',
    PROGRAMADA = 'PROGRAMADA',
    CANCELADA = 'CANCELADA',
}

@Entity('equipos_reservas')
@Index(['equipoId', 'estado'])
@Index(['equipoId', 'fechaInicio', 'fechaFin'])
export class EquipoReserva {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'equipo_id' })
    @Index()
    equipoId: number;

    @ManyToOne(() => Equipo, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({ name: 'obra_id' })
    obraId: number;

    @Column({ name: 'fecha_inicio', type: 'datetime' })
    @Index()
    fechaInicio: Date;

    @Column({ name: 'fecha_fin', type: 'datetime' })
    @Index()
    fechaFin: Date;

    @Column({
        type: 'enum',
        enum: EstadoReserva,
        default: EstadoReserva.PROGRAMADA,
    })
    @Index()
    estado: EstadoReserva;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
