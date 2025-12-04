import { IsString, IsNumber, IsEnum, IsOptional, IsNotEmpty, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { TipoEquipo, EstadoEquipo } from '../entities/equipo.entity';

export class CreateEquipoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsEnum(TipoEquipo)
  @IsNotEmpty()
  tipo: TipoEquipo;

  @IsNumber()
  @Min(0)
  @Max(999999.99)
  @Transform(({ value }) => parseFloat(value))
  alturaMax: number;

  @IsNumber()
  @Min(0)
  @Max(999999.99)
  @Transform(({ value }) => parseFloat(value))
  capacidadMax: number;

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
