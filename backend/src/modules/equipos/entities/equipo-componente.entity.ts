import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Equipo } from './equipo.entity';

@Entity('equipo_componentes')
export class EquipoComponente {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    nombre: string; // "Tramo 12m", "Anclaje Tipo B"

    @Column({ nullable: true })
    tipo: string; // TRAMO, ANILLO, BASE, ANCLAJE

    @Column('decimal', { precision: 10, scale: 2, default: 0 })
    costo_arriendo: number;

    @Column('decimal', { precision: 10, scale: 2, default: 0 })
    costo_logistica: number;

    @Column('int', { default: 0 })
    stock_total: number;

    @Column('int', { default: 0 })
    stock_disponible: number;

    // Optional link to specific Equipment Model (if component is specific)
    // If null, it's a generic component usable by multiple cranes
    @ManyToOne(() => Equipo, { nullable: true })
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;
}
