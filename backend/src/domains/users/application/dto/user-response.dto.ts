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
    @ApiProperty({ example: 'Juan', description: 'Nombre del usuario' })
    nombre: string;

    @Expose()
    @ApiProperty({ example: 'Pérez', description: 'Apellido del usuario' })
    apellido: string;

    @Expose()
    @ApiProperty({ example: '12.345.678-9', description: 'RUT del usuario' })
    rut: string;

    @Expose()
    @ApiProperty({ example: 'jperez', description: 'Nombre de usuario' })
    nombreUsuario: string;

    @Expose({ name: 'nombre_usuario' })
    @ApiProperty({ example: 'jperez', description: 'Nombre de usuario (alias)' })
    nombre_usuario: string;

    @Expose()
    @ApiProperty({
        example: 'comercial',
        enum: ['administrador', 'comercial', 'operador', 'cliente', 'oficina_tecnica', 'finanzas_contabilidad', 'logistica', 'prevencion_riesgos', 'operadores_terreno', 'facturacion'],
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
        example: 'activo',
        enum: ['activo', 'inactivo'],
        description: 'Estado del usuario',
    })
    estado: string;

    @Expose()
    @ApiProperty({
        example: '2025-01-15T10:30:00Z',
        description: 'Fecha de creación',
    })
    createdAt: Date;

    @Expose({ name: 'creadoEn' })
    @ApiProperty({
        example: '2025-01-15T10:30:00Z',
        description: 'Fecha de creación (alias)',
    })
    creadoEn: Date;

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

    @Expose()
    @ApiProperty({
        example: 'https://example.com/avatar.jpg',
        required: false,
        description: 'URL de la foto de perfil',
    })
    foto_perfil?: string;
}
