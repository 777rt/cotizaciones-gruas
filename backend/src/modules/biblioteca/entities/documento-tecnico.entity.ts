import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum CategoriaDocumento {
    NORMATIVA = 'Normativa Chilena',
    TECNICA_EQUIPO = 'Técnica de Equipo',
    CERTIFICACION = 'Certificación Seguridad',
    PERSONAL = 'Competencias Personal',
    GUIA_SITIO = 'Guías y Formularios'
}

export enum TipoArchivo {
    PDF = 'PDF',
    DWG = 'DWG', // Planos
    EXCEL = 'Excel',
    IMG = 'Imagen',
    OTRO = 'Otro'
}

@Entity('biblioteca_tecnica')
export class DocumentoTecnico {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    titulo: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({
        type: 'enum',
        enum: CategoriaDocumento,
        default: CategoriaDocumento.NORMATIVA
    })
    categoria: CategoriaDocumento;

    @Column({ nullable: true })
    modelo_equipo: string; // Para filtrar por modelo de grúa (Tags)

    @Column()
    url_archivo: string; // Link al storage

    @Column({
        type: 'enum',
        enum: TipoArchivo,
        default: TipoArchivo.PDF
    })
    tipo_archivo: TipoArchivo;

    @Column({ type: 'date', nullable: true })
    fecha_vigencia: Date; // Para certificaciones

    @Column({ default: true })
    es_publico: boolean; // Si se puede compartir con cliente

    @Column({ type: 'simple-array', nullable: true })
    tags: string[]; // Etiquetas adicionales

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
