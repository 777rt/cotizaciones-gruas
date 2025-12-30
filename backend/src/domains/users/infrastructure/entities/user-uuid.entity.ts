import {
    Entity,
    Column,
    Index,
} from 'typeorm';
import { BaseEntity } from '../../../../shared/infrastructure/entities/base.entity';
import { UserRole } from '../../application/dto/create-user.dto';

/**
 * Entidad de Usuario - Dominio
 * Extiende de BaseEntity para heredar ID (UUID) y timestaps
 */
@Entity('users')
export class UserEntity extends BaseEntity {
    @Column({ unique: true, length: 150 })
    @Index('idx_user_email')
    email: string;

    @Column({ length: 100 })
    nombre: string;

    @Column({ select: false }) // Por seguridad, no seleccionar password por defecto
    password: string;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.CLIENTE
    })
    @Index('idx_user_role')
    rol: UserRole;

    @Column({ nullable: true, length: 20 })
    telefono: string;

    @Column({ default: true })
    activo: boolean;

    // Campos de auditoría de seguridad
    @Column({ nullable: true, name: 'last_login' })
    lastLogin: Date;

    @Column({ default: 0, name: 'failed_login_attempts' })
    failedLoginAttempts: number;

    @Column({ nullable: true, name: 'locked_until' })
    lockedUntil: Date;
}
