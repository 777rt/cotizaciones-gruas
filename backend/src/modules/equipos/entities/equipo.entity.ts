import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, RelationId } from 'typeorm';
import { User } from '../../users/user.entity';

export enum TipoEquipo {
  GRUA_TORRE = 'grua_torre',
  GRUA_MOVIL = 'grua_movil',
  GRUA_PUENTE = 'grua_puente',
  MONTACARGAS = 'montacargas',
  OTRO = 'otro',
}

export enum EstadoEquipo {
  ACTIVO = 'activo',
  INACTIVO = 'inactivo',
}

@Entity('equipos')
export class Equipo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  nombre: string;

  @Column({
    type: 'enum',
    enum: TipoEquipo,
  })
  tipo: TipoEquipo;

  @Column({ name: 'altura_max', type: 'decimal', precision: 8, scale: 2 })
  alturaMax: number;

  @Column({ name: 'capacidad_max', type: 'decimal', precision: 8, scale: 2 })
  capacidadMax: number;

  @Column({ length: 500, nullable: true })
  descripcion?: string;

  @Column({ length: 255, nullable: true })
  foto?: string;

  @Column({
    type: 'enum',
    enum: EstadoEquipo,
    default: EstadoEquipo.ACTIVO,
  })
  estado: EstadoEquipo;

  // Auditoría - IDs directos
  @RelationId((equipo: Equipo) => equipo.creadoPor)
  creadoPorId: number;

  @RelationId((equipo: Equipo) => equipo.actualizadoPor)
  actualizadoPorId: number;

  // Relaciones
  @ManyToOne(() => User)
  @JoinColumn({ name: 'creado_por' })
  creadoPor?: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'actualizado_por' })
  actualizadoPor?: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
