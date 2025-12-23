
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Equipo } from './equipo.entity';
import { Caracteristica } from './caracteristica.entity';

@Entity('equipo_caracteristica_valores')
@Index(['equipoId', 'caracteristicaId'], { unique: true })
export class EquipoCaracteristicaValor {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'equipo_id' })
    equipoId: number;

    @ManyToOne(() => Equipo)
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    @Column({ name: 'caracteristica_id' })
    caracteristicaId: number;

    @ManyToOne(() => Caracteristica)
    @JoinColumn({ name: 'caracteristica_id' })
    caracteristica: Caracteristica;

    @Column({ name: 'valor_numerico', type: 'decimal', precision: 15, scale: 3, nullable: true })
    valorNumerico: number;

    @Column({ name: 'valor_texto', length: 255, nullable: true })
    valorTexto: string;

    @Column({ name: 'valor_fecha', type: 'date', nullable: true })
    valorFecha: Date;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
