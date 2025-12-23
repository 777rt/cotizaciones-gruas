import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Equipo } from './equipo.entity';
import { CatalogoFalla } from '../../maintenance/entities/catalogo-falla.entity';

export enum TipoMantenimiento {
    PREVENTIVO = 'PREVENTIVO',
    CORRECTIVO = 'CORRECTIVO',
    PREDICTIVO = 'PREDICTIVO',
    INSPECCION = 'INSPECCION',
}

export enum EstadoMantenimiento {
    PENDIENTE = 'PENDIENTE',
    EN_CURSO = 'EN_CURSO',
    COMPLETADO = 'COMPLETADO',
    VENCIDO = 'VENCIDO',
}

@Entity('equipos_mantenimiento')
export class EquipoMantenimiento {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'equipo_id' })
    equipoId: number;

    @ManyToOne(() => Equipo, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({ name: 'catalogo_falla_id', nullable: true })
    catalogoFallaId: number;

    @ManyToOne(() => CatalogoFalla)
    @JoinColumn({ name: 'catalogo_falla_id' })
    catalogoFalla: CatalogoFalla;

    @Column({ length: 200 })
    titulo: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({ type: 'enum', enum: TipoMantenimiento })
    tipo: TipoMantenimiento;

    @Column({ type: 'enum', enum: EstadoMantenimiento, default: EstadoMantenimiento.PENDIENTE })
    estado: EstadoMantenimiento;

    @Column({ type: 'text', nullable: true })
    observaciones: string;

    @Column({ type: 'date', nullable: true, name: 'fecha_programada' })
    fechaProgramada: string;

    @Column({ type: 'date', nullable: true, name: 'fecha_realizada' })
    fechaRealizada: string;

    @Column({ nullable: true })
    adjunto: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
