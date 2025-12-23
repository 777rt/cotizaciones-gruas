import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional, IsDecimal, MaxLength } from 'class-validator';
import { EstadoCuenta } from '../entities/cuenta.entity';
import { Type } from 'class-transformer';

export class CreateCuentaDto {
    @IsNumber()
    @IsNotEmpty()
    cliente_id: number;

    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    nombreProyecto: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    direccionObra: string;

    @IsEnum(EstadoCuenta)
    @IsOptional()
    estadoComercial?: EstadoCuenta;

    @IsNumber()
    @IsOptional()
    ejecutivo_id?: number;

    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    latitud?: number;

    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    longitud?: number;

    // Contactos
    @IsString()
    @IsOptional()
    contactoAdminNombre?: string;

    @IsString()
    @IsOptional()
    contactoAdminTelefono?: string;

    @IsString()
    @IsOptional()
    contactoJefeNombre?: string;

    @IsString()
    @IsOptional()
    contactoJefeTelefono?: string;

    // Tecnicos
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    resistenciaTerreno?: number;

    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    potenciaElectrica?: number;

    @IsString()
    @IsOptional()
    obstaculos?: string;

    @IsString()
    @IsOptional()
    velocidadViento?: string;

    // Maquina
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    alturaGancho?: number;

    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    longitudPluma?: number;

    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    cargaPunta?: number;

    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    cargaMaxima?: number;
}
