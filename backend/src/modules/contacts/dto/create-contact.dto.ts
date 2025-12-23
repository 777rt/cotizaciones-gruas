import { IsString, IsOptional, IsEmail, IsEnum, IsDateString, IsNumber, IsArray } from 'class-validator';
import { ContactRole } from '../entities/contact.entity';

export class CreateContactDto {
    @IsString()
    nombre: string;

    @IsString()
    apellido: string;

    @IsEnum(ContactRole)
    cargo: ContactRole;

    @IsString()
    @IsOptional()
    telefono?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsNumber()
    cliente_id: number;

    @IsArray()
    @IsOptional()
    cuenta_ids?: number[]; // IDs de las obras asignadas

    @IsDateString()
    @IsOptional()
    fecha_nacimiento?: string;

    @IsString()
    @IsOptional()
    notas_generales?: string;
}

export class UpdateContactDto {
    @IsString()
    @IsOptional()
    nombre?: string;

    @IsString()
    @IsOptional()
    apellido?: string;

    @IsEnum(ContactRole)
    @IsOptional()
    cargo?: ContactRole;

    @IsString()
    @IsOptional()
    telefono?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsArray()
    @IsOptional()
    cuenta_ids?: number[];

    @IsDateString()
    @IsOptional()
    fecha_nacimiento?: string;

    @IsString()
    @IsOptional()
    estado?: string;

    @IsString()
    @IsOptional()
    notas_generales?: string;
}
