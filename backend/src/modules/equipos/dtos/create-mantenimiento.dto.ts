import { IsEnum, IsNotEmpty, IsOptional, IsString, IsDateString } from 'class-validator';
import { TipoMantenimiento, EstadoMantenimiento } from '../entities/equipo-mantenimiento.entity';

export class CreateMantenimientoDto {
    @IsNotEmpty()
    @IsString()
    titulo: string;

    @IsOptional()
    @IsString()
    descripcion?: string;

    @IsEnum(TipoMantenimiento)
    tipo: TipoMantenimiento;

    @IsOptional()
    @IsString()
    observaciones?: string;

    @IsOptional()
    @IsDateString()
    fechaProgramada?: string;

    @IsOptional()
    @IsDateString()
    fechaRealizada?: string;

    @IsOptional()
    @IsEnum(EstadoMantenimiento)
    estado?: EstadoMantenimiento;
}

export class UpdateMantenimientoDto {
    @IsOptional()
    @IsString()
    titulo?: string;

    @IsOptional()
    @IsString()
    descripcion?: string;

    @IsOptional()
    @IsEnum(TipoMantenimiento)
    tipo?: TipoMantenimiento;

    @IsOptional()
    @IsString()
    observaciones?: string;

    @IsOptional()
    @IsDateString()
    fechaProgramada?: string;

    @IsOptional()
    @IsDateString()
    fechaRealizada?: string;

    @IsOptional()
    @IsEnum(EstadoMantenimiento)
    estado?: EstadoMantenimiento;
}
