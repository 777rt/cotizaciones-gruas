import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index
} from 'typeorm';
import { Cotizacion } from './cotizacion.entity';
import { User } from '../../modules/users/user.entity';

export enum TipoComentario {
    GENERAL = 'general',
    REVISION = 'revision',
    APROBACION = 'aprobacion',
    RECHAZO = 'rechazo',
    INTERNO = 'interno',
    CLIENTE = 'cliente'
}

@Entity('cotizacion_comentarios')
@Index(['cotizacion_id'])
@Index(['usuario_id'])
export class CotizacionComentario {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'cotizacion_id' })
    cotizacion_id: number;

    @Column({ name: 'usuario_id' })
    usuario_id: number;

    @Column({ name: 'comentario_padre_id', nullable: true })
    comentario_padre_id: number;

    @Column({
        type: 'enum',
        enum: TipoComentario,
        default: TipoComentario.GENERAL
    })
    tipo: TipoComentario;

    @Column({ type: 'text' })
    comentario: string;

    @Column({ default: false })
    es_importante: boolean;

    @Column({ default: false })
    es_interno: boolean;

    @CreateDateColumn()
    created_at: Date;

    @Column({ type: 'timestamp', nullable: true })
    deleted_at: Date;

    // Relaciones
    @ManyToOne(() => Cotizacion, cotizacion => cotizacion.comentarios)
    @JoinColumn({ name: 'cotizacion_id' })
    cotizacion: Cotizacion;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'usuario_id' })
    usuario: User;

    @ManyToOne(() => CotizacionComentario, { nullable: true })
    @JoinColumn({ name: 'comentario_padre_id' })
    comentario_padre: CotizacionComentario;

    @OneToMany(() => CotizacionComentario, comentario => comentario.comentario_padre)
    respuestas: CotizacionComentario[];
}
