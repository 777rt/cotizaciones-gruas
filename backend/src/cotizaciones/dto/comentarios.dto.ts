import { IsNotEmpty, IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';

export enum TipoComentario {
    GENERAL = 'general',
    REVISION = 'revision',
    APROBACION = 'aprobacion',
    RECHAZO = 'rechazo',
    INTERNO = 'interno',
    CLIENTE = 'cliente'
}

export class CreateComentarioDto {
    @IsNotEmpty({ message: 'El comentario es obligatorio' })
    @IsString()
    comentario: string;

    @IsOptional()
    @IsEnum(TipoComentario)
    tipo?: TipoComentario;

    @IsOptional()
    @IsBoolean()
    es_importante?: boolean;

    @IsOptional()
    @IsBoolean()
    es_interno?: boolean;
}

export class AprobarCotizacionDto {
    @IsOptional()
    @IsString()
    comentario?: string;
}

export class RechazarCotizacionDto {
    @IsNotEmpty({ message: 'El motivo es obligatorio' })
    @IsString()
    motivo: string;

    @IsNotEmpty({ message: 'El comentario es obligatorio' })
    @IsString()
    comentario: string;
}

export class DevolverRevisionDto {
    @IsNotEmpty({ message: 'El motivo es obligatorio' })
    @IsString()
    motivo: string;

    @IsOptional()
    @IsString()
    comentario?: string;
}
