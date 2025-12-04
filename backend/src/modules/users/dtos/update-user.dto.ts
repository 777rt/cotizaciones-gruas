import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsOptional, MinLength, IsString } from 'class-validator';

export class UpdateUserDto extends PartialType(CreateUserDto) {
    
    // Opcional: definir validación distinta a la del CreateUserDto
    @IsOptional()
    @IsString()
    @MinLength(6)
    password?: string;
}
