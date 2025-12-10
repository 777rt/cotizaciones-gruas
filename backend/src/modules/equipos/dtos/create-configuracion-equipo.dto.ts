import { IsString, IsNumber, IsOptional, IsArray, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateConfiguracionEquipoDto {
    @IsString()
    tipoPluma: string;

    @IsNumber()
    @Min(0)
    alturaTotal: number;

    @IsString()
    base: string;

    @IsNumber()
    @Min(0)
    contrapeso: number;

    @IsArray()
    @IsOptional()
    seccionesTorre: any[];

    @IsNumber()
    @IsOptional()
    largoPluma: number;

    @IsNumber()
    @IsOptional()
    anguloMin: number;

    @IsNumber()
    @IsOptional()
    anguloMax: number;

    @IsNumber()
    @IsOptional()
    pesoPluma: number;

    @IsNumber()
    @IsOptional()
    capacidadPunta: number;

    @IsArray()
    @IsOptional()
    seccionesPluma: any[];

    @IsNumber()
    @IsOptional()
    contraplumaLargo: number;

    @IsNumber()
    @IsOptional()
    contraplumaPeso: number;

    @IsNumber()
    @IsOptional()
    capacidadMaxContrapesos: number;
}
