import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

/**
 * Entidad de Usuario - Capa de Infraestructura
 * 
 * Representa la tabla 'usuarios' en la base de datos
 * Mapea directamente a la estructura de la BD
 */
@Entity('usuarios')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true, length: 255 })
    @Index('idx_user_email')
    email: string;

    @Column({ length: 255 })
    nombre: string;

    @Column({ length: 255 })
    password: string;

    @Column({ length: 50 })
    @Index('idx_user_rol')
    rol: string;

    @Column({ nullable: true, length: 20 })
    telefono: string;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @Column({ nullable: true, name: 'last_login' })
    lastLogin: Date;

    @Column({ default: 0, name: 'failed_login_attempts' })
    failedLoginAttempts: number;

    @Column({ nullable: true, name: 'locked_until' })
    lockedUntil: Date;
}
