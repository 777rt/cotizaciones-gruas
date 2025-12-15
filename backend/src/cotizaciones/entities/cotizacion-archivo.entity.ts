import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Cotizacion } from './cotizacion.entity';

@Entity('cotizacion_archivos')
export class CotizacionArchivo {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'cotizacion_id' })
    cotizacion_id: number;

    @Column({ length: 255 })
    nombre_original: string;

    @Column({ length: 255 })
    nombre_archivo: string;

    @Column({ length: 100, nullable: true })
    mimetype: string;

    @Column({ type: 'int', nullable: true })
    tamano: number;

    @CreateDateColumn()
    created_at: Date;

    @Column({ name: 'created_by', nullable: true })
    created_by: number;

    @ManyToOne(() => Cotizacion, cotizacion => cotizacion.archivos)
    @JoinColumn({ name: 'cotizacion_id' })
    cotizacion: Cotizacion;
}
