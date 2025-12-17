import { IsString, IsNumber, IsEnum, IsOptional, IsNotEmpty, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { TipoEquipo, EstadoEquipo, NivelTrabajo } from '../entities/equipo.entity';

export class CreateEquipoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsEnum(TipoEquipo)
  @IsNotEmpty()
  tipo: TipoEquipo;

  @IsString()
  @IsOptional()
  marca?: string;

  @IsString()
  @IsOptional()
  modelo?: string;

  // --- Datos Técnicos ---

  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  alturaMax: number;

  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  capacidadMax: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  pesoElevacionNominal?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  pesoEfectivoElevacion?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  amplitudMax?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  momentoNominal?: number;

  @IsEnum(NivelTrabajo)
  @IsOptional()
  nivelTrabajo?: NivelTrabajo;

  @IsString()
  @IsOptional()
  alimentacion?: string;

  @IsString()
  @IsOptional()
  tipoCombustible?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  potenciaNominal?: number;

  @IsString()
  @IsOptional()
  espacioMontaje?: string;

  @IsNumber()
  @IsOptional()
  @Min(1900)
  @Max(2100)
  anioFabricacion?: number;

  // --- Datos Financieros ---

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  valorAdquisicion?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseInt(value, 10))
  vidaUtilAnios?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  costoSeguroAnual?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  costoMantenimientoMensual?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  costoOperadorMensual?: number;

  // --- Otros ---

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value === '' ? null : value)
  descripcion?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value === '' ? null : value)
  foto?: string;

  @IsEnum(EstadoEquipo)
  @IsOptional()
  estado?: EstadoEquipo;
}
