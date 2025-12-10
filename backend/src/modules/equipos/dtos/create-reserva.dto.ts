import { IsNotEmpty, IsNumber, IsDateString } from 'class-validator';

export class CreateReservaDto {
    @IsNumber()
    @IsNotEmpty()
    obraId: number;

    @IsDateString()
    @IsNotEmpty()
    fechaInicio: string;

    @IsDateString()
    @IsNotEmpty()
    fechaFin: string;
}
