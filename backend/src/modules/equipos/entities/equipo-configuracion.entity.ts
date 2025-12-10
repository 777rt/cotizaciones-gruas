import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Equipo } from './equipo.entity';

@Entity('equipos_configuraciones')
export class EquipoConfiguracion {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'equipo_id' })
    equipoId: number;

    @OneToOne(() => Equipo, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({ name: 'tipo_pluma', length: 100 })
    tipoPluma: string;

    @Column({ name: 'altura_total', type: 'decimal', precision: 10, scale: 2 })
    alturaTotal: number;

    @Column({ length: 100 })
    base: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    contrapeso: number;

    @Column({ name: 'secciones_torre', type: 'json', nullable: true })
    seccionesTorre: any[];

    // --- Configuración de Pluma (Alcance y Carga) ---
    @Column({ name: 'largo_pluma', type: 'decimal', precision: 10, scale: 2, default: 0 })
    largoPluma: number;

    @Column({ name: 'angulo_min', type: 'decimal', precision: 5, scale: 2, default: 0 })
    anguloMin: number;

    @Column({ name: 'angulo_max', type: 'decimal', precision: 5, scale: 2, default: 0 })
    anguloMax: number;

    @Column({ name: 'peso_pluma', type: 'decimal', precision: 10, scale: 2, default: 0 })
    pesoPluma: number;

    @Column({ name: 'capacidad_punta', type: 'decimal', precision: 10, scale: 2, default: 0 })
    capacidadPunta: number;

    @Column({ name: 'tramos_pluma', type: 'json', nullable: true })
    seccionesPluma: any[]; // Mapeado a tramos_pluma en BD

    // --- Configuración de Contrapluma ---
    @Column({ name: 'contrapluma_largo', type: 'decimal', precision: 10, scale: 2, default: 0 })
    contraplumaLargo: number;

    @Column({ name: 'contrapluma_peso', type: 'decimal', precision: 10, scale: 2, default: 0 })
    contraplumaPeso: number;

    @Column({ name: 'capacidad_max_contrapesos', type: 'decimal', precision: 10, scale: 2, default: 0 })
    capacidadMaxContrapesos: number;

    @Column({ type: 'text', nullable: true })
    resumen: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
