import { IsString, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para cambio de contraseña
 */
export class ChangePasswordDto {
    @ApiProperty({
        example: 'OldPassword123!',
        description: 'Contraseña actual del usuario',
    })
    @IsString()
    currentPassword: string;

    @ApiProperty({
        example: 'NewPassword123!',
        description: 'Nueva contraseña (mínimo 8 caracteres, debe incluir mayúscula, minúscula y número)',
        minLength: 8,
    })
    @IsString()
    @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
        {
            message: 'La nueva contraseña debe contener al menos una mayúscula, una minúscula y un número',
        },
    )
    newPassword: string;
}
