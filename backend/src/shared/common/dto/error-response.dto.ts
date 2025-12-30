import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
    @ApiProperty({ example: 400, description: 'Código de estado HTTP' })
    statusCode: number;

    @ApiProperty({ example: '2025-12-30T10:00:00.000Z', description: 'Marca de tiempo del error' })
    timestamp: string;

    @ApiProperty({ example: '/api/v1/users', description: 'Ruta de la solicitud' })
    path: string;

    @ApiProperty({ example: 'El email ya está registrado', description: 'Mensaje legible del error' })
    message: string;

    @ApiProperty({ example: 'ConflictException', description: 'Nombre técnico del error' })
    error: string;

    @ApiProperty({ example: null, required: false, description: 'Detalles adicionales de validación' })
    errors?: any;
}
