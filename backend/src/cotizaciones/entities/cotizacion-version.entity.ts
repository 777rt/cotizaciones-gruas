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

@Entity('cotizacion_versiones')
@Index(['cotizacion_id'])
export class CotizacionVersion {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'cotizacion_id', insert: false, update: false })
    cotizacion_id: number;

    @Column()
    numero_version: number;

    @Column({ type: 'longtext' })
    snapshot: string;

    @Column({ type: 'text', nullable: true })
    motivo: string;

    @Column({ name: 'creado_por_id', insert: false, update: false })
    creado_por_id: number;

    @CreateDateColumn()
    created_at: Date;

    // Relaciones
    @ManyToOne(() => Cotizacion, cotizacion => cotizacion.versiones)
    @JoinColumn({ name: 'cotizacion_id' })
    cotizacion: Cotizacion;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'creado_por_id' })
    creador: User;
}
