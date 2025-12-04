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

  @UpdateDateColumn({ name: 'actualizado_en' })
  actualizadoEn: Date;
}
