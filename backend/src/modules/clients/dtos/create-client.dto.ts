import { IsString, IsEmail, IsOptional, IsEnum, IsNotEmpty, Length } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateClientDto {
    @IsString()
    @IsNotEmpty()
    @Length(3, 20)
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    rut: string;

    @IsString()
    @IsNotEmpty()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    nombreFantasia: string;

    @IsOptional()
    @Transform(({ value }) => value === '' ? null : value)
    estado?: string;

    @IsString()
    @IsNotEmpty()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    razonSocial: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value)
    giro?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value?.trim())
    email?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value?.trim())
    telefono?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value)
    direccion?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value)
    comuna?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value)
    ciudad?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value)
    region?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value)
    contactoNombre?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value?.trim())
    contactoEmail?: string;

    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' && value.trim() === '' ? null : value?.trim())
    contactoTelefono?: string;
}
