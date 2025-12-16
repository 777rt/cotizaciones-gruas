import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber } from 'class-validator';
import { ConfigScope } from '../entities/system-config.entity';

export class CreateSystemConfigDto {
    @IsString()
    @IsNotEmpty()
    key: string;

    @IsString()
    @IsNotEmpty()
    value: string;

    @IsEnum(ConfigScope)
    @IsOptional()
    scope?: ConfigScope;

    @IsNumber()
    @IsOptional()
    scopeId?: number;

    @IsString()
    @IsOptional()
    category?: string;

    @IsString()
    @IsOptional()
    description?: string;
}
