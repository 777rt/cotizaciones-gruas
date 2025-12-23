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
    EXPIRADA = 'EXPIRADA',
}

export enum TipoReserva {
    BLANDA = 'BLANDA', // Soft Reservation (Quotations)
    DURA = 'DURA',     // Hard Reservation (Contracts)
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
        enum: TipoReserva,
        default: TipoReserva.BLANDA
    })
    tipo: TipoReserva;

    @Column({ name: 'fecha_expiracion', type: 'datetime', nullable: true })
    fechaExpiracion: Date;

    @Column({ name: 'documento_origen_id', nullable: true })
    documentoOrigenId: number;

    @Column({ name: 'documento_origen_tipo', length: 50, nullable: true })
    documentoOrigenTipo: string; // 'COTIZACION', 'CONTRATO'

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
