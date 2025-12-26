import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './application/controllers/users.controller';
import { UsersService } from './domain/services/users.service';
import { PasswordValidationService } from './domain/services/password-validation.service';
import { PasswordResetService } from './domain/services/password-reset.service';
import { User } from './infrastructure/entities/user.entity';
import { UsersRepository } from './infrastructure/repositories/users.repository';

/**
 * Módulo de Usuarios - Arquitectura Vertical Slices
 * 
 * Organización:
 * - application/: Controladores y DTOs (capa de entrada)
 * - domain/: Servicios y lógica de negocio
 * - infrastructure/: Entidades, repositorios y adaptadores
 */
@Module({
    imports: [TypeOrmModule.forFeature([User])],
    controllers: [UsersController],
    providers: [
        UsersService,
        PasswordValidationService,
        PasswordResetService,
        UsersRepository,
    ],
    exports: [UsersService, UsersRepository],
})
export class UsersModule { }
