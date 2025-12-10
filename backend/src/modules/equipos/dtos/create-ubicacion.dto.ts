import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsDateString, IsLatitude, IsLongitude, IsString } from 'class-validator';
import { TipoUbicacion } from '../entities/equipo-ubicacion.entity';

export class CreateUbicacionDto {
    @IsEnum(TipoUbicacion)
    @IsNotEmpty()
    tipoUbicacion: TipoUbicacion;

    @IsOptional()
    @IsNumber()
    obraId?: number;

    @IsLatitude()
    @IsNotEmpty()
    lat: number;

    @IsLongitude()
    @IsNotEmpty()
    lng: number;

    @IsDateString()
    @IsNotEmpty()
    fechaInicio: string;

    @IsOptional()
    @IsString()
    direccion?: string;

    @IsOptional()
    @IsString()
    nombreObra?: string;
}
