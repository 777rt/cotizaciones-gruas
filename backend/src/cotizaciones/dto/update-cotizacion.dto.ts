import { PartialType } from '@nestjs/mapped-types';
import { CreateCotizacionDto } from './create-cotizacion.dto';
import { IsEnum, IsOptional } from 'class-validator';

export enum EstadoCotizacion {
    DRAFT = 'draft',
    ENVIADA = 'enviada',
    REVISION_INTERNA = 'revision_interna',
    APROBACION_GERENCIAL = 'aprobacion_gerencial',
    CLIENTE_REVISANDO = 'cliente_revisando',
    ACEPTADA = 'aceptada',
    CERRADA = 'cerrada',
    PERDIDA = 'perdida'
}

export class UpdateCotizacionDto extends PartialType(CreateCotizacionDto) {
    @IsOptional()
    @IsEnum(EstadoCotizacion)
    estado?: EstadoCotizacion;
}
