import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

/**
 * DTO de respuesta de usuarios
 * 
 * Excluye campos sensibles (password) de las respuestas
 * Solo expone los campos necesarios para el frontend
 */
@Exclude()
export class UserResponseDto {
    @Expose()
    @ApiProperty({ example: 1, description: 'ID único del usuario' })
    id: number;

    @Expose()
    @ApiProperty({ example: 'john.doe@example.com', description: 'Email del usuario' })
    email: string;

    @Expose()
    @ApiProperty({ example: 'John Doe', description: 'Nombre completo' })
    nombre: string;

    @Expose()
    @ApiProperty({
        example: 'comercial',
        enum: ['admin', 'comercial', 'operador', 'cliente'],
        description: 'Rol del usuario',
    })
    rol: string;

    @Expose()
    @ApiProperty({
        example: '+56912345678',
        required: false,
        description: 'Teléfono de contacto',
    })
    telefono?: string;

    @Expose()
    @ApiProperty({
        example: '2025-01-15T10:30:00Z',
        description: 'Fecha de creación',
    })
    createdAt: Date;

    @Expose()
    @ApiProperty({
        example: '2025-01-15T10:30:00Z',
        description: 'Fecha de última actualización',
    })
    updatedAt: Date;

    @Expose()
    @ApiProperty({
        example: true,
        description: 'Estado activo del usuario',
    })
    activo?: boolean;
}
