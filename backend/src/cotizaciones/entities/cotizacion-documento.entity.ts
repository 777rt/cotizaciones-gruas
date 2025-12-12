import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    Index
} from 'typeorm';
import { Cotizacion } from './cotizacion.entity';
import { User } from '../../modules/users/user.entity';

@Entity('cotizacion_documentos')
@Index(['cotizacion_id'])
export class CotizacionDocumento {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'cotizacion_id' })
    cotizacion_id: number;

    @Column({ length: 255 })
    nombre_original: string;

    @Column({ length: 255 })
    nombre_almacenado: string;

    @Column({ length: 10 })
    extension: string;

    @Column({ length: 100 })
    mime_type: string;

    @Column({ type: 'bigint' })
    tamanio_bytes: number;

    @Column({ length: 500 })
    ruta_almacenamiento: string;

    @Column({ length: 500, nullable: true })
    url_publica: string;

    @Column({ length: 100 })
    tipo_documento: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({ default: false })
    es_publico: boolean;

    @Column({ default: true })
    requiere_autenticacion: boolean;

    @Column({ default: false })
    es_generado: boolean;

    @Column({ name: 'documento_generado_id', nullable: true })
    documento_generado_id: number;

    @CreateDateColumn()
    fecha_subida: Date;

    @Column({ name: 'subido_por_id' })
    subido_por_id: number;

    @Column({ type: 'timestamp', nullable: true })
    deleted_at: Date;

    // Relaciones
    @ManyToOne(() => Cotizacion, cotizacion => cotizacion.documentos)
    @JoinColumn({ name: 'cotizacion_id' })
    cotizacion: Cotizacion;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'subido_por_id' })
    subido_por: User;
}
