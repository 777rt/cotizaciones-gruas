import { Injectable, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import { CreateUserDto } from '../../application/dto/create-user.dto';
import { UpdateUserDto } from '../../application/dto/update-user.dto';
import { UserResponseDto } from '../../application/dto/user-response.dto';
import { ChangePasswordDto } from '../../application/dto/change-password.dto';
import { PasswordValidationService } from './password-validation.service';
import * as bcrypt from 'bcryptjs';
import { plainToClass } from 'class-transformer';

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
    ) { }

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
    async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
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

        // Transformar a DTO de respuesta (excluye password)
        return plainToClass(UserResponseDto, user, { excludeExtraneousValues: true });
    }

    /**
     * Obtener todos los usuarios
     * 
     * @returns Lista de usuarios (sin contraseñas)
     */
    async findAll(): Promise<UserResponseDto[]> {
        const users = await this.usersRepository.findAll();
        return users.map(user =>
            plainToClass(UserResponseDto, user, { excludeExtraneousValues: true })
        );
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
            throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
        }
        return plainToClass(UserResponseDto, user, { excludeExtraneousValues: true });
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
    async update(id: number, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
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

        const updatedUser = await this.usersRepository.update(id, updateUserDto);
        return plainToClass(UserResponseDto, updatedUser, { excludeExtraneousValues: true });
    }

    /**
     * Eliminar un usuario (soft delete)
     * 
     * @param id ID del usuario
     * @throws NotFoundException si no existe
     */
    async remove(id: number): Promise<void> {
        const user = await this.usersRepository.findById(id);
        if (!user) {
            throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
        }
        await this.usersRepository.delete(id);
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
}
