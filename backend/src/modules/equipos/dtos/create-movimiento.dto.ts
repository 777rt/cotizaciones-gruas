import { IsNotEmpty, IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreateMovimientoDto {
    @IsOptional()
    @IsNumber()
    obraOrigenId?: number;

    @IsNumber()
    @IsNotEmpty()
    obraDestinoId: number;

    @IsDateString()
    @IsNotEmpty()
    fechaSalida: string;

    @IsDateString()
    @IsNotEmpty()
    fechaLlegadaEstimada: string;
}
