import { PartialType } from '@nestjs/mapped-types';
import { CreateActividadCrmDto } from './create-actividad-crm.dto';
import { IsEnum, IsOptional, IsDateString } from 'class-validator';

export class UpdateActividadCrmDto extends PartialType(CreateActividadCrmDto) {
    @IsOptional()
    @IsEnum(['pendiente', 'completada', 'vencida', 'cancelada'])
    estado?: 'pendiente' | 'completada' | 'vencida' | 'cancelada';

    @IsOptional()
    @IsDateString()
    fechaRealizada?: string;
}
