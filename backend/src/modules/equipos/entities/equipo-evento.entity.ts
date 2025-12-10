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

export enum TipoEvento {
    TRASLADO = 'TRASLADO',
    INICIO_OBRA = 'INICIO_OBRA',
    FIN_OBRA = 'FIN_OBRA',
    RESERVA = 'RESERVA',
}

@Entity('equipos_eventos')
@Index(['equipoId', 'fecha'])
export class EquipoEvento {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'equipo_id' })
    @Index()
    equipoId: number;

    @ManyToOne(() => Equipo, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({
        name: 'tipo_evento',
        type: 'enum',
        enum: TipoEvento,
    })
    tipoEvento: TipoEvento;

    @Column({ type: 'datetime' })
    @Index()
    fecha: Date;

    @Column({ type: 'json', nullable: true })
    datos?: Record<string, any>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
