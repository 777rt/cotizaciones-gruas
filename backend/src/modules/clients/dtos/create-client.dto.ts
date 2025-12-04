import { IsString, IsEmail, IsOptional, IsEnum, IsNotEmpty, Length } from 'class-validator';
import { Transform } from 'class-transformer';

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
    @Transform(({ value }) => value === '' ? null : value)
    email?: string;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    telefono?: string;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    direccion?: string;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    comuna?: string;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    ciudad?: string;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    region?: string;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    contactoNombre?: string;

    @IsEmail()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    contactoEmail?: string;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    contactoTelefono?: string;

    @IsEnum(['activo', 'inactivo', 'bloqueado'])
    @IsOptional()
    estado?: string;
}
