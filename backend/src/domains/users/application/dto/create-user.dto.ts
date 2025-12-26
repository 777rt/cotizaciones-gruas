import {
    IsEmail,
    IsString,
    MinLength,
    MaxLength,
    IsOptional,
    IsEnum,
    Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum UserRole {
    ADMIN = 'admin',
    COMERCIAL = 'comercial',
    OPERADOR = 'operador',
    CLIENTE = 'cliente',
}

/**
 * DTO para creación de usuarios
 * 
 * Validaciones:
 * - Email válido y único
 * - Contraseña segura (mínimo 8 caracteres, mayúscula, minúscula, número)
 * - Nombre entre 3-100 caracteres
 * - Rol válido del enum
 */
export class CreateUserDto {
    @ApiProperty({
        example: 'john.doe@example.com',
        description: 'Email del usuario (único)',
    })
    @IsEmail({}, { message: 'El email debe ser válido' })
    email: string;

    @ApiProperty({
        example: 'John Doe',
        description: 'Nombre completo del usuario',
        minLength: 3,
        maxLength: 100,
    })
    @IsString()
    @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
    @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
    nombre: string;

    @ApiProperty({
        example: 'SecurePass123!',
        description: 'Contraseña del usuario (mínimo 8 caracteres, debe incluir mayúscula, minúscula y número)',
        minLength: 8,
    })
    @IsString()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
        {
            message: 'La contraseña debe contener al menos una mayúscula, una minúscula y un número',
        },
    )
    password: string;

    @ApiProperty({
        example: 'comercial',
        enum: UserRole,
        description: 'Rol del usuario en el sistema',
    })
    @IsEnum(UserRole, { message: 'El rol debe ser válido (admin, comercial, operador, cliente)' })
    rol: UserRole;

    @ApiProperty({
        example: '+56912345678',
        required: false,
        description: 'Teléfono de contacto (opcional)',
    })
    @IsOptional()
    @IsString()
    @Matches(/^\+?[1-9]\d{1,14}$/, {
        message: 'El teléfono debe ser un número válido en formato internacional',
    })
    telefono?: string;
}
