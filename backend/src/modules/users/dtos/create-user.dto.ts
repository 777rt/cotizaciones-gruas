import { IsString, IsEmail, IsOptional, MinLength, IsEnum } from 'class-validator';

export enum UserRole {
    ADMINISTRADOR = 'administrador',
    COMERCIAL = 'comercial',
    OFICINA_TECNICA = 'oficina_tecnica',
    LOGISTICA = 'logistica',
    PREVENCION_RIESGOS = 'prevencion_riesgos',
    OPERADORES_TERRENO = 'operadores_terreno',
    FINANZAS_CONTABILIDAD = 'finanzas_contabilidad',
    FACTURACION = 'facturacion'
}

export enum UserStatus {
    ACTIVO = 'activo',
    INACTIVO = 'inactivo'
}

export class CreateUserDto {
    @IsString()
    nombre: string;

    @IsString()
    apellido: string;

    @IsString()
    rut: string;

    @IsString()
    @IsOptional()
    telefono?: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(6)
    password: string;

    @IsEnum(UserRole, {
        message:
            'El rol debe ser uno de: administrador, comercial, oficina_tecnica, logistica, prevencion_riesgos, operadores_terreno, finanzas_contabilidad, facturacion'
    })
    rol: UserRole;

    @IsString()
    @IsOptional()
    nombre_usuario?: string;

    @IsEnum(UserStatus, {
        message: 'El estado debe ser: activo o inactivo'
    })
    @IsOptional()
    estado?: UserStatus;
}
