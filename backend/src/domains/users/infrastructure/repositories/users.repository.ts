import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

/**
 * Repositorio de Usuarios - Capa de Infraestructura
 * 
 * Responsabilidades:
 * - Abstraer acceso a datos
 * - Encapsular queries de TypeORM
 * - Proveer métodos de persistencia
 */
@Injectable()
export class UsersRepository {
    constructor(
        @InjectRepository(User)
        private readonly repository: Repository<User>,
    ) { }

    /**
     * Crear un nuevo usuario
     */
    async create(data: Partial<User>): Promise<User> {
        const user = this.repository.create(data);
        return this.repository.save(user);
    }

    /**
     * Obtener todos los usuarios activos
     */
    async findAll(): Promise<User[]> {
        return this.repository.find({
            where: { activo: true },
            order: { createdAt: 'DESC' },
        });
    }

    /**
     * Obtener todos los usuarios (incluyendo inactivos)
     */
    async findAllTotal(): Promise<User[]> {
        return this.repository.find({
            order: { createdAt: 'DESC' },
        });
    }

    /**
     * Buscar usuario por ID
     */
    async findById(id: number): Promise<User | null> {
        return this.repository.findOne({ where: { id } });
    }

    /**
     * Buscar usuario por email
     */
    async findByEmail(email: string): Promise<User | null> {
        // Explicitly select password just in case it is hidden by default
        return this.repository.createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.email = :email', { email })
            .getOne();
    }

    /**
     * Buscar usuarios por rol
     */
    async findByRole(rol: string): Promise<User[]> {
        return this.repository.find({
            where: { rol, activo: true },
            order: { nombre: 'ASC' },
        });
    }

    /**
     * Actualizar un usuario
     */
    async update(id: number, data: Partial<User>): Promise<User> {
        await this.repository.update(id, data);
        return this.findById(id);
    }

    /**
     * Eliminar un usuario (soft delete)
     */
    async delete(id: number): Promise<void> {
        await this.repository.update(id, { activo: false });
    }

    /**
     * Eliminar permanentemente un usuario
     */
    async hardDelete(id: number): Promise<void> {
        await this.repository.delete(id);
    }

    /**
     * Registrar intento de login fallido
     */
    async incrementFailedLoginAttempts(id: number): Promise<void> {
        await this.repository.increment({ id }, 'failedLoginAttempts', 1);
    }

    /**
     * Resetear intentos de login fallidos
     */
    async resetFailedLoginAttempts(id: number): Promise<void> {
        await this.repository.update(id, {
            failedLoginAttempts: 0,
            lockedUntil: null,
        });
    }

    /**
     * Bloquear usuario temporalmente
     */
    async lockUser(id: number, minutes: number): Promise<void> {
        const lockedUntil = new Date();
        lockedUntil.setMinutes(lockedUntil.getMinutes() + minutes);

        await this.repository.update(id, { lockedUntil });
    }

    /**
     * Actualizar última fecha de login
     */
    async updateLastLogin(id: number): Promise<void> {
        await this.repository.update(id, { lastLogin: new Date() });
    }
}
