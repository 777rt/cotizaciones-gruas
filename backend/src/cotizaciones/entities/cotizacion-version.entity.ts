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
@Index(['cotizacion_id'])
@Index(['parent_version_id'])
export class CotizacionVersion {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'cotizacion_id', insert: false, update: false })
    cotizacion_id: number;

    @Column({ type: 'int', nullable: true })
    parent_version_id: number;

    @Column()
    numero_version: number;

    @Column({ length: 20, default: 'v0.1' })
    version_label: string;

    @Column({ length: 50, default: 'BORRADOR' })
    etapa: string;

    @Column({ type: 'longtext' })
    snapshot: string;

    @Column({ type: 'longtext', nullable: true })
    delta_changes: string;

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

    @ManyToOne(() => CotizacionVersion)
    @JoinColumn({ name: 'parent_version_id' })
    parent_version: CotizacionVersion;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'creado_por_id' })
    creador: User;
}
