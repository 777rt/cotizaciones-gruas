import { IsString, IsEnum, IsOptional, IsDateString, IsNumber, IsArray, IsBoolean } from 'class-validator';

export class CreateActividadCrmDto {
    @IsEnum(['recordatorio', 'visita_obra', 'llamada', 'reunion', 'email', 'propuesta'])
    tipo: 'recordatorio' | 'visita_obra' | 'llamada' | 'reunion' | 'email' | 'propuesta';

    @IsString()
    titulo: string;

    @IsOptional()
    @IsString()
    descripcion?: string;

    @IsDateString()
    fechaProgramada: string;

    @IsEnum(['baja', 'media', 'alta', 'urgente'])
    @IsOptional()
    prioridad?: 'baja' | 'media' | 'alta' | 'urgente';

    @IsOptional()
    @IsNumber()
    cotizacionId?: number;

    @IsOptional()
    @IsNumber()
    clienteId?: number;

    @IsOptional()
    @IsNumber()
    equipoId?: number;

    @IsOptional()
    @IsString()
    asignadoA?: string;

    @IsOptional()
    @IsString()
    creadoPor?: string;

    @IsOptional()
    @IsString()
    ubicacion?: string;

    @IsOptional()
    @IsNumber()
    duracionEstimada?: number;

    @IsOptional()
    @IsArray()
    participantes?: string[];

    @IsOptional()
    @IsBoolean()
    sincronizarGoogle?: boolean;

    @IsOptional()
    @IsBoolean()
    sincronizarOutlook?: boolean;
}
