import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  apellido: string;

  @Column({ unique: true })
  rut: string;

  @Column({ nullable: true })
  telefono: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  nombre_usuario: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  foto_perfil: string;

  @Column({
    type: 'enum',
    enum: [
      'administrador',
      'moderador',
      'usuario_estandar',
      'comercial',
      'oficina_tecnica',
      'logistica',
      'prevencion_riesgos',
      'operadores_terreno',
      'finanzas_contabilidad',
      'facturacion'
    ]
  })
  rol: string;

  @Column({
    type: 'enum',
    enum: ['activo', 'inactivo'],
    default: 'activo'
  })
  estado: string;

  @CreateDateColumn({ name: 'creado_en' })
  creadoEn: Date;

  @Column({ name: 'ultimo_login', type: 'timestamp', nullable: true })
  ultimoLogin: Date;

  // Campos de seguridad de contraseña
  @Column({ name: 'password_reset_token', nullable: true })
  passwordResetToken: string;

  @Column({ name: 'password_reset_expires', type: 'timestamp', nullable: true })
  passwordResetExpires: Date;

  @Column({ name: 'debe_cambiar_password', default: false })
  debeCambiarPassword: boolean;

  @Column({ name: 'es_password_temporal', default: false })
  esPasswordTemporal: boolean;

  @Column({ name: 'ultimo_cambio_password', type: 'timestamp', nullable: true })
  ultimoCambioPassword: Date;

  @Column({ name: 'intentos_fallidos', default: 0 })
  intentosFallidos: number;

  @Column({ name: 'bloqueado_hasta', type: 'timestamp', nullable: true })
  bloqueadoHasta: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  actualizadoEn: Date;
}
