import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn, RelationId } from 'typeorm';
import { User } from '../../users/user.entity';
import { Centro } from '../../inventario/entities/centro.entity';
import { Almacen } from '../../inventario/entities/almacen.entity';

export enum TipoEquipo {
  GRUA_TORRE = 'GRUA_TORRE',
  GRUA_MOVIL = 'GRUA_MOVIL',
  PLUMA = 'PLUMA',
  EQUIPO_APOYO = 'EQUIPO_APOYO',
  OTRO = 'OTRO',
}

export enum EstadoEquipo {
  OPERATIVA = 'OPERATIVA',
  MANTENCION = 'MANTENCION',
  FUERA_SERVICIO = 'FUERA_SERVICIO',
  BAJA = 'BAJA',
}

export enum EstadoComercialEquipo {
  DISPONIBLE = 'DISPONIBLE',
  RESERVADO = 'RESERVADO', // Bloqueo Suave (Cotización enviada)
  COMPROMETIDO = 'COMPROMETIDO', // Bloqueo Fuerte (Contrato/Cotización aceptada)
  NO_DISPONIBLE = 'NO_DISPONIBLE', // Mantenimiento o Baja
}

export enum NivelTrabajo {
  A1 = 'A1', A2 = 'A2', A3 = 'A3', A4 = 'A4',
  A5 = 'A5', A6 = 'A6', A7 = 'A7', A8 = 'A8',
}

@Entity('equipos')
export class Equipo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 36, generated: 'uuid', unique: true })
  uuid: string; // SAP Integration Key

  @Column({ length: 150 })
  nombre: string;

  @Column({ length: 100, nullable: true })
  marca: string; // Ej. Linden Comansa

  @Column({ length: 100, nullable: true })
  modelo: string; // Ej. 11LC-160

  @Column({
    type: 'enum',
    enum: TipoEquipo,
  })
  tipo: TipoEquipo;

  @Column({ name: 'numero_serie', length: 50, nullable: true })
  numeroSerie: string; // SAP EQUNR / GERNR

  @Column({ name: 'id_tecnico', length: 50, nullable: true })
  idTecnico: string; // SAP TIDNR

  // --- DATOS MAESTROS TECNICOS (Ficha Técnica) ---
  @Column({ name: 'peso_elevacion_nominal', type: 'decimal', precision: 10, scale: 2, default: 0 })
  pesoElevacionNominal: number; // T

  @Column({ name: 'peso_efectivo_elevacion', type: 'decimal', precision: 10, scale: 2, default: 0 })
  pesoEfectivoElevacion: number; // T

  @Column({ name: 'altura_max', type: 'decimal', precision: 8, scale: 2 })
  alturaMax: number; // m

  @Column({ name: 'amplitud_max', type: 'decimal', precision: 8, scale: 2, default: 0 })
  amplitudMax: number; // m (Alcance)

  @Column({ name: 'momento_nominal', type: 'decimal', precision: 10, scale: 2, default: 0 })
  momentoNominal: number; // Ton-m

  @Column({
    name: 'nivel_trabajo',
    type: 'enum',
    enum: NivelTrabajo,
    default: NivelTrabajo.A4
  })
  nivelTrabajo: NivelTrabajo;

  @Column({ name: 'capacidad_max', type: 'decimal', precision: 8, scale: 2 })
  capacidadMax: number;

  @Column({ length: 150, nullable: true })
  alimentacion: string; // Ej. 380V Trifásico

  @Column({ name: 'tipo_combustible', length: 50, nullable: true })
  tipoCombustible: string; // Ej. Diesel, Eléctrico

  @Column({ name: 'potencia_nominal', type: 'decimal', precision: 10, scale: 2, nullable: true })
  potenciaNominal: number; // kW

  @Column({ name: 'espacio_montaje', length: 255, nullable: true })
  espacioMontaje: string; // Ej. Losa de hormigón 6x6m

  @Column({ name: 'anio_fabricacion', type: 'int', nullable: true })
  anioFabricacion: number;

  @Column({ length: 500, nullable: true })
  descripcion?: string;

  @Column({ length: 255, nullable: true })
  foto?: string;

  @Column({
    type: 'enum',
    enum: EstadoEquipo,
    default: EstadoEquipo.OPERATIVA,
  })
  estado: EstadoEquipo;

  @Column({
    name: 'estado_comercial',
    type: 'enum',
    enum: EstadoComercialEquipo,
    default: EstadoComercialEquipo.DISPONIBLE,
  })
  estadoComercial: EstadoComercialEquipo;

  cotizacionActualId: number;

  // --- JERARQUIA DE EQUIPOS ---
  @Column({ name: 'equipo_padre_id', nullable: true })
  equipoPadreId: number;

  @ManyToOne(() => Equipo, (equipo) => equipo.subEquipos)
  @JoinColumn({ name: 'equipo_padre_id' })
  equipoPadre: Equipo;

  @OneToMany(() => Equipo, (equipo) => equipo.equipoPadre)
  subEquipos: Equipo[];

  // --- UBICACION INVENTARIO ---
  @Column({ name: 'centro_id', nullable: true })
  centroId: number;

  @ManyToOne(() => Centro)
  @JoinColumn({ name: 'centro_id' })
  centro: Centro;

  @Column({ name: 'centro_costo', length: 20, nullable: true })
  centroCosto: string; // SAP KOSTL

  @Column({ name: 'almacen_id', nullable: true })
  almacenId: number;

  @ManyToOne(() => Almacen)
  @JoinColumn({ name: 'almacen_id' })
  almacen: Almacen;

  // --- DATOS FINANCIEROS (TCO) ---
  @Column({ name: 'valor_adquisicion', type: 'decimal', precision: 12, scale: 2, default: 0 })
  valorAdquisicion: number; // Costo de compra

  @Column({ name: 'fecha_arranque', type: 'date', nullable: true })
  fechaArranque: Date; // SAP INBDT - Start-up Date

  @Column({ name: 'vida_util_anios', type: 'int', default: 10 })
  vidaUtilAnios: number;

  @Column({ name: 'costo_seguro_anual', type: 'decimal', precision: 10, scale: 2, default: 0 })
  costoSeguroAnual: number;

  @Column({ name: 'costo_mantenimiento_mensual', type: 'decimal', precision: 10, scale: 2, default: 0 })
  costoMantenimientoMensual: number;

  @Column({ name: 'costo_operador_mensual', type: 'decimal', precision: 10, scale: 2, default: 0 })
  costoOperadorMensual: number; // Si aplica costo estándar interno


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
