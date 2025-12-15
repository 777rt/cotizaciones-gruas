import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class GenerarFacturaDesdeCotizacionDto {
    @IsNotEmpty()
    @IsNumber()
    cotizacion_id: number;

    @IsNotEmpty()
    @IsNumber()
    cliente_id: number;

    @IsNotEmpty()
    @IsNumber()
    monto_neto: number;

    @IsNotEmpty()
    @IsNumber()
    monto_iva: number;

    @IsNotEmpty()
    @IsNumber()
    monto_total: number;

    @IsNotEmpty()
    @IsString()
    detalle_glosa: string;

    @IsNotEmpty()
    items: any[];
}
