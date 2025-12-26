import { IsNumber, IsPositive, Min, Max, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para simulación de precios con validaciones estrictas de seguridad
 * Previene: Integer overflow, valores negativos, manipulación de parámetros
 */
export class SimulatePriceDto {
    @ApiProperty({
        description: 'Precio base del equipo/servicio',
        example: 150000,
        minimum: 0,
        maximum: 999999999
    })
    @IsNumber({}, { message: 'basePrice debe ser un número válido' })
    @Type(() => Number)
    @IsPositive({ message: 'basePrice debe ser positivo' })
    @Min(0, { message: 'basePrice no puede ser negativo' })
    @Max(999999999, { message: 'basePrice excede el límite máximo (999,999,999)' })
    basePrice: number;

    @ApiProperty({
        description: 'Duración del arriendo en meses',
        example: 6,
        minimum: 1,
        maximum: 120
    })
    @IsNumber({}, { message: 'durationMonths debe ser un número válido' })
    @Type(() => Number)
    @IsPositive({ message: 'durationMonths debe ser positivo' })
    @Min(1, { message: 'durationMonths debe ser al menos 1 mes' })
    @Max(120, { message: 'durationMonths no puede exceder 120 meses (10 años)' })
    durationMonths: number;

    @ApiProperty({
        description: 'Distancia en kilómetros para cálculo logístico',
        example: 50,
        minimum: 0,
        maximum: 10000
    })
    @IsNumber({}, { message: 'distanceKm debe ser un número válido' })
    @Type(() => Number)
    @Min(0, { message: 'distanceKm no puede ser negativo' })
    @Max(10000, { message: 'distanceKm no puede exceder 10,000 km' })
    distanceKm: number;

    @ApiProperty({
        description: 'Factor de descuento opcional (0-1)',
        example: 0.1,
        required: false,
        minimum: 0,
        maximum: 1
    })
    @IsOptional()
    @IsNumber({}, { message: 'discountFactor debe ser un número válido' })
    @Type(() => Number)
    @Min(0, { message: 'discountFactor no puede ser negativo' })
    @Max(1, { message: 'discountFactor no puede exceder 1 (100%)' })
    discountFactor?: number;
}
