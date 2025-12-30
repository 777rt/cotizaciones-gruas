import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({
        example: 'usuario@dominio.com',
        description: 'Correo electrónico del usuario',
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        example: 'Password123!',
        description: 'Contraseña del usuario',
    })
    @IsString()
    @MinLength(6)
    password: string;
}
