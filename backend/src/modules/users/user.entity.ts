import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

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

  @Column()
  rol: string;

  @Column()
  estado: string;
}
