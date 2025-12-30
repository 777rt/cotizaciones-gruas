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
    ADMIN = 'administrador',
    MODERADOR = 'moderador',
    USUARIO_ESTANDAR = 'usuario_estandar',
    COMERCIAL = 'comercial',
    OPERADOR = 'operador',
    CLIENTE = 'cliente',
    OFICINA_TECNICA = 'oficina_tecnica',
    LOGISTICA = 'logistica',
    FINANZAS = 'finanzas_contabilidad',
    OPERADORES_TERRENO = 'operadores_terreno',
    PREVENCION = 'prevencion_riesgos',
    FACTURACION = 'facturacion'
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
        example: 'John',
        description: 'Primer nombre del usuario',
        minLength: 2,
        maxLength: 50,
    })
    @IsString()
    @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
    @MaxLength(50, { message: 'El nombre no puede exceder 50 caracteres' })
    nombre: string;

    @ApiProperty({
        example: 'Doe',
        description: 'Apellido del usuario',
        minLength: 2,
        maxLength: 50,
    })
    @IsString()
    @MinLength(2, { message: 'El apellido debe tener al menos 2 caracteres' })
    @MaxLength(50, { message: 'El apellido no puede exceder 50 caracteres' })
    apellido: string;

    @ApiProperty({
        example: '12.345.678-9',
        description: 'RUT del usuario',
        required: false
    })
    @IsOptional()
    @IsString()
    rut?: string;

    @ApiProperty({
        example: 'jdoe',
        description: 'Nombre de usuario para login',
        required: false
    })
    @IsOptional()
    @IsString()
    nombre_usuario?: string;

    @ApiProperty({
        example: 'jdoe',
        description: 'Nombre de usuario (camelCase)',
        required: false
    })
    @IsOptional()
    @IsString()
    nombreUsuario?: string;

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
    telefono?: string;

    @ApiProperty({
        example: 'activo',
        enum: ['activo', 'inactivo'],
        description: 'Estado del usuario',
        required: false
    })
    @IsOptional()
    @IsString()
    estado?: string;
}
