import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Cotizacion } from '../../../cotizaciones/entities/cotizacion.entity';
import { CotizacionItem } from '../../../cotizaciones/entities/cotizacion-item.entity';
import { User } from '../../users/user.entity';

export enum EstadoContrato {
    BORRADOR = 'borrador',
    PENDIENTE_FIRMA = 'pendiente_firma',
    VIGENTE = 'vigente',
    FINALIZADO = 'finalizado',
    CANCELADO = 'cancelado'
}

@Entity('contratos')
export class Contrato {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    codigo: string; // CON-2025-001

    // Relación One-to-One lógica con Cotización (una cotización genera un contrato principal)
    @ManyToOne(() => Cotizacion)
    @JoinColumn({ name: 'cotizacion_origen_id' })
    cotizacionOrigen: Cotizacion;

    @Column({ name: 'cotizacion_origen_id' })
    cotizacion_origen_id: number;

    // Partes
    @Column({ type: 'json' })
    datos_cliente: any; // Snapshot de datos del cliente al momento de firma

    @Column({ type: 'json' })
    datos_proveedor: any; // Snapshot datos empresa

    // Detalles Operativos
    @Column({ type: 'date' })
    fecha_inicio: Date;

    @Column({ type: 'date', nullable: true })
    fecha_termino: Date; // Nullable si es indefinido

    @Column({ type: 'int', default: 30 })
    duracion_minima_dias: number;

    // Detalles Financieros (Snapshot)
    @Column({ type: 'decimal', precision: 12, scale: 2 })
    monto_mensual_neto: number;

    @Column({ type: 'varchar', length: 10, default: 'CLP' })
    moneda: string;

    // Firmas
    @Column({ default: false })
    firmado_cliente: boolean;

    @Column({ type: 'datetime', nullable: true })
    fecha_firma_cliente: Date;

    @Column({ default: false })
    firmado_proveedor: boolean;

    @Column({ type: 'varchar', length: 50, default: EstadoContrato.BORRADOR })
    estado: EstadoContrato;

    @Column({ type: 'text', nullable: true })
    observaciones: string;

    @Column({ type: 'text', nullable: true })
    clausulas_legales: string; // Texto completo de cláusulas (Responsabilidad, Uso, Daños)

    // Auditoría
    @CreateDateColumn()
    created_at: Date;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'creado_por_id' })
    creador: User;

    @Column({ name: 'creado_por_id', nullable: true })
    creado_por_id: number;
}
