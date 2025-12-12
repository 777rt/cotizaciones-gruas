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

@Entity('cotizacion_historial')
@Index(['cotizacion_id'])
@Index(['fecha'])
export class CotizacionHistorial {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'cotizacion_id', insert: false, update: false })
    cotizacion_id: number;

    @Column({ name: 'usuario_id', insert: false, update: false })
    usuario_id: number;

    @Column({ length: 100 })
    accion: string;

    @Column({ length: 50, nullable: true })
    estado_anterior: string;

    @Column({ length: 50, nullable: true })
    estado_nuevo: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({ type: 'text', nullable: true })
    cambios: string;

    @CreateDateColumn()
    fecha: Date;

    // Relaciones
    @ManyToOne(() => Cotizacion, cotizacion => cotizacion.historial)
    @JoinColumn({ name: 'cotizacion_id' })
    cotizacion: Cotizacion;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'usuario_id' })
    usuario: User;
}
