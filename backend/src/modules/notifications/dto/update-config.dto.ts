import { IsBoolean, IsEnum, IsString, IsOptional } from 'class-validator';
import { TriggerSource } from '../entities/system-alert.entity';

export class UpdateConfigDto {
    @IsEnum(TriggerSource)
    triggerSource: TriggerSource;

    @IsBoolean()
    @IsOptional()
    emailEnabled?: boolean;

    @IsBoolean()
    @IsOptional()
    smsEnabled?: boolean;

    @IsBoolean()
    @IsOptional()
    inAppEnabled?: boolean;

    @IsString()
    @IsOptional()
    frequency?: string;
}
