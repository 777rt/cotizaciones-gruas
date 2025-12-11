import { IsEnum, IsString, IsNotEmpty } from 'class-validator';
import { AlertType, TriggerSource } from '../entities/system-alert.entity';

export class CreateAlertDto {
    @IsEnum(AlertType)
    type: AlertType;

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    message: string;

    @IsEnum(TriggerSource)
    triggerSource: TriggerSource;
}
