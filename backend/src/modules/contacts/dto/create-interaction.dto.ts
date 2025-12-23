import { IsString, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { InteractionType } from '../entities/contact-interaction.entity';

export class CreateInteractionDto {
    @IsNumber()
    contact_id: number;

    @IsEnum(InteractionType)
    tipo: InteractionType;

    @IsString()
    detalle: string;

    @IsOptional()
    fecha?: Date;
}
