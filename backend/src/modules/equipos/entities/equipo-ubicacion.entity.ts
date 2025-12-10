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

export enum TipoUbicacion {
    PATIO = 'PATIO',
    OBRA = 'OBRA',
}

@Entity('equipos_ubicaciones')
@Index(['equipoId', 'fechaFin'])
export class EquipoUbicacion {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'equipo_id' })
    @Index()
    equipoId: number;

    @ManyToOne(() => Equipo, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({
        name: 'tipo_ubicacion',
        type: 'enum',
        enum: TipoUbicacion,
        default: TipoUbicacion.PATIO,
    })
    tipoUbicacion: TipoUbicacion;

    @Column({ name: 'obra_id', nullable: true })
    obraId?: number;

    // Coordenadas geográficas
    @Column({ type: 'decimal', precision: 10, scale: 8 })
    lat: number;

    @Column({ type: 'decimal', precision: 11, scale: 8 })
    lng: number;

    // Información adicional
    @Column({ type: 'text', nullable: true })
    direccion?: string;

    @Column({ name: 'nombre_obra', type: 'varchar', length: 255, nullable: true })
    nombreObra?: string;

    @Column({ name: 'fecha_inicio', type: 'datetime' })
    @Index()
    fechaInicio: Date;

    @Column({ name: 'fecha_fin', type: 'datetime', nullable: true })
    @Index()
    fechaFin?: Date;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
