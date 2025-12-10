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

export enum EstadoMovimiento {
    PENDIENTE = 'PENDIENTE',
    EN_CURSO = 'EN_CURSO',
    COMPLETADO = 'COMPLETADO',
}

@Entity('movimiento_equipos')
@Index(['equipoId', 'estado'])
export class MovimientoEquipo {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'equipo_id' })
    @Index()
    equipoId: number;

    @ManyToOne(() => Equipo, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({ name: 'obra_origen_id', nullable: true })
    obraOrigenId?: number;

    @Column({ name: 'obra_destino_id' })
    obraDestinoId: number;

    @Column({ name: 'fecha_salida', type: 'datetime' })
    @Index()
    fechaSalida: Date;

    @Column({ name: 'fecha_llegada_estimada', type: 'datetime' })
    fechaLlegadaEstimada: Date;

    @Column({
        type: 'enum',
        enum: EstadoMovimiento,
        default: EstadoMovimiento.PENDIENTE,
    })
    @Index()
    estado: EstadoMovimiento;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
