import { IsString, IsEmail, IsOptional, IsEnum, IsNotEmpty, Length } from 'class-validator';

export class CreateClientDto {
    @IsString()
    @IsNotEmpty()
    @Length(8, 12)
    rut: string;

    @IsString()
    @IsNotEmpty()
    nombreFantasia: string;

    @IsString()
    @IsNotEmpty()
    razonSocial: string;

    @IsString()
    @IsOptional()
    giro?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    telefono?: string;

    @IsString()
    @IsOptional()
    direccion?: string;

    @IsString()
    @IsOptional()
    comuna?: string;

    @IsString()
    @IsOptional()
    ciudad?: string;

    @IsString()
    @IsOptional()
    region?: string;

    @IsString()
    @IsOptional()
    contactoNombre?: string;

    @IsEmail()
    @IsOptional()
    contactoEmail?: string;

    @IsString()
    @IsOptional()
    contactoTelefono?: string;

    @IsEnum(['activo', 'inactivo', 'bloqueado'])
    @IsOptional()
    estado?: string;
}
