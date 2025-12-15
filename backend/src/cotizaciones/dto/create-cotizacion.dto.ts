import { IsNotEmpty, IsNumber, IsString, IsOptional, IsBoolean, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCotizacionDto {
    @IsNotEmpty({ message: 'El cliente es obligatorio' })
    @IsNumber()
    cliente_id: number;

    @IsOptional()
    @IsNumber()
    obra_id?: number;

    @IsOptional()
    @IsString()
    direccion_obra?: string;

    @IsOptional()
    @IsString()
    contacto_nombre?: string;

    @IsOptional()
    @IsString()
    contacto_fono?: string;

    @IsOptional()
    @IsString()
    contacto_email?: string;

    @IsOptional()
    @IsString()
    tiempo_estimado_arriendo?: string;

    @IsNotEmpty({ message: 'La fecha de emisión es obligatoria' })
    @IsString()
    fecha_emision: string;

    @IsNotEmpty({ message: 'La fecha de vigencia es obligatoria' })
    @IsString()
    fecha_vigencia: string;

    @IsOptional()
    @IsBoolean()
    requiere_factura?: boolean;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    iva?: number;

    @IsOptional()
    @IsString()
    etiqueta_interna?: string;

    @IsOptional()
    @IsString()
    responsable_firma?: string;

    @IsOptional()
    @IsString()
    notas?: string;

    // Términos y condiciones
    @IsOptional()
    @IsNumber()
    validez_dias?: number;

    @IsOptional()
    @IsString()
    forma_pago?: string;

    @IsOptional()
    @IsString()
    plazo_entrega?: string;

    @IsOptional()
    @IsString()
    garantia?: string;

    @IsOptional()
    @IsString()
    condiciones_adicionales?: string;

    @IsOptional()
    @IsString()
    observaciones?: string;

    // Campos legales y normativos
    @IsOptional()
    @IsString()
    moneda?: string;

    @IsOptional()
    @IsBoolean()
    revision_precios?: boolean;

    @IsOptional()
    @IsString()
    clausula_responsabilidad?: string;

    @IsOptional()
    @IsString()
    clausula_penalizaciones?: string;

    @IsOptional()
    @IsString()
    clausula_sustitucion?: string;
}
