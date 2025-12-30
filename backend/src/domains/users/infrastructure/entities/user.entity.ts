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

    @Column({ nullable: true, length: 255 })
    apellido: string;

    @Column({ nullable: true, length: 50 })
    rut: string;

    @Column({ name: 'nombre_usuario', nullable: true, length: 100 })
    nombreUsuario: string;

    @Column({ length: 255 })
    password: string;

    @Column({ length: 50 })
    @Index('idx_user_rol')
    rol: string;

    @Column({ nullable: true, length: 20 })
    telefono: string;

    @Column({ default: true })
    activo: boolean;

    @Column({ nullable: true, length: 50 })
    estado: string;

    @CreateDateColumn({ name: 'creado_en' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'actualizado_en' })
    updatedAt: Date;

    @Column({ nullable: true, name: 'ultimo_login' })
    lastLogin: Date;

    @Column({ default: 0, name: 'intentos_fallidos' })
    failedLoginAttempts: number;

    @Column({ nullable: true, name: 'bloqueado_hasta' })
    lockedUntil: Date;

    @Column({ nullable: true, name: 'current_hashed_refresh_token', select: false })
    currentHashedRefreshToken: string;

    @Column({ nullable: true, select: false })
    salt: string;
}
