import { PartialType } from '@nestjs/mapped-types';
import { CreateCotizacionDto } from './create-cotizacion.dto';
import { IsEnum, IsOptional } from 'class-validator';

import { EstadoCotizacion } from '../entities/cotizacion.entity';

export class UpdateCotizacionDto extends PartialType(CreateCotizacionDto) {
    @IsOptional()
    @IsEnum(EstadoCotizacion)
    estado?: EstadoCotizacion;
}
