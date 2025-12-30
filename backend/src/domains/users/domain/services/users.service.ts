import { Injectable, NotFoundException, ConflictException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import { CreateUserDto } from '../../application/dto/create-user.dto';
import { UpdateUserDto } from '../../application/dto/update-user.dto';
import { UserResponseDto } from '../../application/dto/user-response.dto';
import { ChangePasswordDto } from '../../application/dto/change-password.dto';
import { DashboardStatsDto } from '../../application/dto/dashboard-stats.dto';
import { PasswordValidationService } from './password-validation.service';
import * as bcrypt from 'bcryptjs';
import { plainToClass } from 'class-transformer';
import { UserNotFoundException } from '../exceptions/user-not-found.exception';
import { ActivityLogsService } from '../../../../modules/activity-logs/activity-logs.service';
import { TipoAccion, ModuloSistema } from '../../../../modules/activity-logs/activity-log.entity';

/**
 * Servicio de Usuarios - Capa de Dominio
 * 
 * Responsabilidades:
 * - Implementar lógica de negocio
 * - Validar reglas de dominio
 * - Orquestar operaciones entre repositorios
 * - Transformar entidades a DTOs de respuesta
 */
@Injectable()
export class UsersService {
    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly passwordValidationService: PasswordValidationService,
        private readonly activityLogsService: ActivityLogsService
    ) { }

    /**
     * Valida que el usuario sea dueño del recurso o sea Admin
     */
    async ensureOwnership(resourceUserId: number, currentUser: any): Promise<void> {
        if (currentUser.rol === 'admin') return;
        if (currentUser.userId !== resourceUserId) {
            throw new ForbiddenException('No tienes permiso para acceder o modificar este recurso');
        }
    }

    /**
     * Crear un nuevo usuario
     * 
     * Validaciones:
     * - Email único
     * - Contraseña segura
     * 
     * @param createUserDto Datos del usuario a crear
     * @returns Usuario creado (sin contraseña)
     */
    async create(createUserDto: CreateUserDto, currentUser?: any): Promise<UserResponseDto> {
        // Validar si el email ya existe
        const existingUser = await this.usersRepository.findByEmail(createUserDto.email);
        if (existingUser) {
            throw new ConflictException('El email ya está registrado');
        }

        // Validar fortaleza de contraseña
        this.passwordValidationService.validate(createUserDto.password);

        // Hash de contraseña
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

        // Crear usuario
        const user = await this.usersRepository.create({
            ...createUserDto,
            password: hashedPassword,
        });

        // Log Activity
        await this.activityLogsService.logAction({
            tipoAccion: TipoAccion.CREAR,
            accion: 'Creación de Usuario',
            modulo: ModuloSistema.USUARIOS,
            detalles: `Usuario creado: ${user.email} (${user.rol})`,
            usuarioId: currentUser?.userId || null,
            recursoId: user.id,
            recursoTipo: 'User',
            exitoso: true
        });

        return this.mapToResponseDto(user);
    }

    /**
     * Centraliza la transformación de Entidad a DTO de respuesta
     */
    private mapToResponseDto(user: any): UserResponseDto {
        const dto = plainToClass(UserResponseDto, user, { excludeExtraneousValues: true });

        // Mapeos explícitos y fallbacks para asegurar visualización en frontend
        dto.nombre = user.nombre;
        dto.apellido = user.apellido;
        dto.rut = user.rut;
        dto.email = user.email;
        dto.rol = user.rol || 'comercial';
        dto.estado = user.estado || 'activo';
        dto.nombre_usuario = user.nombreUsuario || user.nombre_usuario || '';
        dto.nombreUsuario = user.nombreUsuario || '';
        dto.creadoEn = user.createdAt;
        dto.activo = user.activo;

        console.log(`[UsersService] Mapped user ${user.id}: rut=${dto.rut}, email=${dto.email}`);
        return dto;
    }

    /**
     * Obtener todos los usuarios
     * 
     * @returns Lista de usuarios (sin contraseñas)
     */
    async findAll(): Promise<UserResponseDto[]> {
        const users = await this.usersRepository.findAll();
        return users.map(user => this.mapToResponseDto(user));
    }

    /**
     * Obtener un usuario por ID
     * 
     * @param id ID del usuario
     * @returns Usuario encontrado (sin contraseña)
     * @throws NotFoundException si no existe
     */
    async findOne(id: number): Promise<UserResponseDto> {
        const user = await this.usersRepository.findById(id);
        if (!user) {
            throw new UserNotFoundException(id);
        }
        return this.mapToResponseDto(user);
    }

    /**
     * Buscar usuario por email (para autenticación)
     * 
     * @param email Email del usuario
     * @returns Usuario con contraseña (para validación)
     */
    async findByEmail(email: string) {
        return this.usersRepository.findByEmail(email);
    }

    /**
     * Actualizar un usuario
     * 
     * @param id ID del usuario
     * @param updateUserDto Datos a actualizar
     * @returns Usuario actualizado (sin contraseña)
     * @throws NotFoundException si no existe
     */
    async update(id: number, updateUserDto: UpdateUserDto, currentUser?: any): Promise<UserResponseDto> {
        const user = await this.usersRepository.findById(id);
        if (!user) {
            throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
        }

        // Si se actualiza el email, validar que no esté en uso
        if (updateUserDto.email && updateUserDto.email !== user.email) {
            const existingUser = await this.usersRepository.findByEmail(updateUserDto.email);
            if (existingUser) {
                throw new ConflictException('El email ya está registrado');
            }
        }

        // Si se actualiza la contraseña, validar y hashear
        if (updateUserDto.password) {
            this.passwordValidationService.validate(updateUserDto.password);
            updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
        }

        // Capture previous state for logging
        const previousData = { ...user };
        delete previousData.password; // Don't log password

        const updatedUser = await this.usersRepository.update(id, updateUserDto);

        // Log Activity
        await this.activityLogsService.logAction({
            tipoAccion: TipoAccion.ACTUALIZAR,
            accion: 'Actualización de Usuario',
            modulo: ModuloSistema.USUARIOS,
            detalles: `Usuario actualizado: ${updatedUser.email}`,
            usuarioId: currentUser?.userId || null,
            recursoId: updatedUser.id,
            recursoTipo: 'User',
            datosAnteriores: previousData,
            datosNuevos: { ...updateUserDto, password: '***' },
            exitoso: true
        });

        return this.mapToResponseDto(updatedUser);
    }

    /**
     * Eliminar un usuario (soft delete)
     * 
     * @param id ID del usuario
     * @throws NotFoundException si no existe
     */
    async remove(id: number, currentUser?: any): Promise<void> {
        const user = await this.usersRepository.findById(id);
        if (!user) {
            throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
        }

        await this.usersRepository.delete(id);

        // Log Activity
        await this.activityLogsService.logAction({
            tipoAccion: TipoAccion.ELIMINAR,
            accion: 'Eliminación de Usuario',
            modulo: ModuloSistema.USUARIOS,
            detalles: `Usuario eliminado: ${user.email}`,
            usuarioId: currentUser?.userId || null,
            recursoId: id,
            recursoTipo: 'User',
            exitoso: true
        });
    }

    /**
     * Cambiar contraseña de un usuario
     * 
     * @param id ID del usuario
     * @param changePasswordDto Contraseña actual y nueva
     * @throws NotFoundException si no existe el usuario
     * @throws UnauthorizedException si la contraseña actual es incorrecta
     */
    async changePassword(id: number, changePasswordDto: ChangePasswordDto): Promise<void> {
        const user = await this.usersRepository.findById(id);
        if (!user) {
            throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
        }

        // Verificar contraseña actual
        const isPasswordValid = await bcrypt.compare(
            changePasswordDto.currentPassword,
            user.password,
        );
        if (!isPasswordValid) {
            throw new UnauthorizedException('La contraseña actual es incorrecta');
        }

        // Validar nueva contraseña
        this.passwordValidationService.validate(changePasswordDto.newPassword);

        // Hash de nueva contraseña
        const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);

        // Actualizar contraseña
        await this.usersRepository.update(id, { password: hashedPassword });
    }

    /**
     * Obtener estadísticas del dashboard de usuarios
     * 
     * @returns Estadísticas completas del dashboard
     */
    async getDashboardStats(): Promise<DashboardStatsDto> {
        const users = await this.usersRepository.findAllTotal();
        const now = new Date();

        // Total de usuarios
        const totalUsers = users.length;

        // Calcular usuarios activos por período
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const activeUsers = {
            daily: users.filter(u => u.lastLogin && new Date(u.lastLogin) >= oneDayAgo).length,
            weekly: users.filter(u => u.lastLogin && new Date(u.lastLogin) >= oneWeekAgo).length,
            monthly: users.filter(u => u.lastLogin && new Date(u.lastLogin) >= oneMonthAgo).length,
        };

        // Calcular tasa de crecimiento (últimos 30 días vs 30 días anteriores)
        const twoMonthsAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        const usersLastMonth = users.filter(u => new Date(u.createdAt) >= oneMonthAgo).length;
        const usersPreviousMonth = users.filter(u => {
            const createdAt = new Date(u.createdAt);
            return createdAt >= twoMonthsAgo && createdAt < oneMonthAgo;
        }).length;

        const growthRate = usersPreviousMonth > 0
            ? ((usersLastMonth - usersPreviousMonth) / usersPreviousMonth) * 100
            : usersLastMonth > 0 ? 100 : 0;

        // Nuevos vs Recurrentes (últimos 30 días)
        const newUsers = users.filter(u => new Date(u.createdAt) >= oneMonthAgo).length;
        const recurringUsers = users.filter(u => {
            const createdAt = new Date(u.createdAt);
            return createdAt < oneMonthAgo && u.lastLogin && new Date(u.lastLogin) >= oneMonthAgo;
        }).length;

        // Datos de tendencia (últimos 6 meses)
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const trendData = [];

        for (let i = 5; i >= 0; i--) {
            const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const nextMonthDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

            const count = users.filter(u => {
                const createdAt = new Date(u.createdAt);
                return createdAt >= monthDate && createdAt < nextMonthDate;
            }).length;

            trendData.push({
                month: monthNames[monthDate.getMonth()],
                count: count
            });
        }

        return {
            totalUsers,
            activeUsers,
            growthRate: Math.round(growthRate * 10) / 10, // Redondear a 1 decimal
            newVsRecurring: {
                new: newUsers,
                recurring: recurringUsers
            },
            trendData
        };
    }
}
