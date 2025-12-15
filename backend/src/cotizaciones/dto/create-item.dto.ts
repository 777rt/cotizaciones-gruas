import { IsNotEmpty, IsNumber, IsString, IsOptional, IsEnum, Min, IsBoolean } from 'class-validator';

export enum TipoItem {
    EQUIPO = 'equipo',
    SERVICIO = 'servicio',
    PRODUCTO = 'producto',
    MANO_OBRA = 'mano_obra',
    OTRO = 'otro'
}

export enum TipoTarifa {
    VENTA = 'venta',
    RENTA_DIA = 'renta_dia',
    RENTA_SEMANA = 'renta_semana',
    RENTA_MES = 'renta_mes',
    SERVICIO = 'servicio',
    OTRO = 'otro'
}

export class CreateItemDto {
    @IsNotEmpty({ message: 'La cotización es obligatoria' })
    @IsNumber()
    cotizacion_id: number;

    @IsOptional()
    @IsNumber()
    equipo_id?: number;

    @IsNotEmpty({ message: 'El tipo es obligatorio' })
    @IsEnum(TipoItem)
    tipo: TipoItem;

    @IsOptional()
    @IsEnum(TipoTarifa)
    tipo_tarifa?: TipoTarifa;

    @IsNotEmpty({ message: 'La descripción es obligatoria' })
    @IsString()
    descripcion: string;

    @IsOptional()
    @IsString()
    especificaciones?: string;

    @IsNotEmpty({ message: 'La cantidad es obligatoria' })
    @IsNumber()
    @Min(0.01, { message: 'La cantidad debe ser mayor a 0' })
    cantidad: number;

    @IsNotEmpty({ message: 'La unidad es obligatoria' })
    @IsString()
    unidad: string;

    @IsNotEmpty({ message: 'El precio unitario es obligatorio' })
    @IsNumber()
    @Min(0.01, { message: 'El precio debe ser mayor a 0' })
    precio_unitario: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    descuento?: number;

    @IsOptional()
    @IsNumber()
    precio_base_original?: number;

    @IsOptional()
    @IsNumber()
    precio_lista_cliente?: number;

    @IsOptional()
    @IsNumber()
    precio_minimo?: number;

    @IsOptional()
    @IsBoolean()
    precio_bloqueado?: boolean;

    @IsOptional()
    @IsBoolean()
    es_mensual?: boolean;

    @IsOptional()
    @IsString()
    motivo_ajuste?: string;

    @IsOptional()
    @IsNumber()
    margen_utilidad?: number;

    @IsOptional()
    @IsNumber()
    orden?: number;
}
