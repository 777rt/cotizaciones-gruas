import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';
import { Client as Cliente } from '../../modules/clients/entities/client.entity';
import { Equipo } from '../../modules/equipos/entities/equipo.entity';

@Entity('actividades_crm')
export class ActividadCRM {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({
        type: 'enum',
        enum: ['recordatorio', 'visita_obra', 'llamada', 'reunion', 'email', 'propuesta']
    })
    tipo: 'recordatorio' | 'visita_obra' | 'llamada' | 'reunion' | 'email' | 'propuesta';

    @Column({ length: 255 })
    titulo: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({ type: 'datetime' })
    fechaProgramada: Date;

    @Column({ type: 'datetime', nullable: true })
    fechaRealizada: Date;

    @Column({
        type: 'enum',
        enum: ['pendiente', 'completada', 'vencida', 'cancelada'],
        default: 'pendiente'
    })
    estado: 'pendiente' | 'completada' | 'vencida' | 'cancelada';

    @Column({
        type: 'enum',
        enum: ['baja', 'media', 'alta', 'urgente'],
        default: 'media'
    })
    prioridad: 'baja' | 'media' | 'alta' | 'urgente';

    // Relaciones
    @Column({ nullable: true })
    cotizacionId: number;

    @ManyToOne(() => Cotizacion, { nullable: true })
    @JoinColumn({ name: 'cotizacionId' })
    cotizacion: Cotizacion;

    @Column({ nullable: true })
    clienteId: number;

    @ManyToOne(() => Cliente, { nullable: true })
    @JoinColumn({ name: 'clienteId' })
    cliente: Cliente;

    @Column({ nullable: true })
    equipoId: number;

    @ManyToOne(() => Equipo, { nullable: true })
    @JoinColumn({ name: 'equipoId' })
    equipo: Equipo;

    // Responsables
    @Column({ length: 100, nullable: true })
    asignadoA: string;

    @Column({ length: 100, nullable: true })
    creadoPor: string;

    // Detalles específicos
    @Column({ length: 500, nullable: true })
    ubicacion: string;

    @Column({ type: 'int', nullable: true })
    duracionEstimada: number; // en minutos

    @Column({ type: 'json', nullable: true })
    participantes: string[];

    @Column({ type: 'json', nullable: true })
    resultadoVisita: any;

    // Sincronización externa
    @Column({ length: 255, nullable: true })
    googleCalendarEventId: string;

    @Column({ length: 255, nullable: true })
    outlookEventId: string;

    @Column({ type: 'boolean', default: false })
    sincronizado: boolean;

    @Column({ type: 'datetime', nullable: true })
    ultimaSincronizacion: Date;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
