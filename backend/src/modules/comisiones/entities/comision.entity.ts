import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/user.entity';
import { Cotizacion } from '../../../cotizaciones/entities/cotizacion.entity';
import { Cuenta } from '../../cuentas/entities/cuenta.entity';

export enum TipoOperacion {
    ARRIENDO_MENSUAL = 'Arriendo Mensual',
    MONTAJE_DESMONTAJE = 'Montaje/Desmontaje',
    SERVICIO_TECNICO = 'Servicio Técnico',
    VENTA_DIRECTA = 'Venta Directa'
}

export enum EstadoPagoComision {
    CALCULADA = 'calculada', // Provisoria
    APROBADA = 'aprobada', // Factura emitida y validada
    LISTA_PAGO = 'lista_pago', // Factura pagada por cliente
    PAGADA = 'pagada', // Abonada al vendedor
    ANULADA = 'anulada'
}

@Entity('comisiones')
export class Comision {
    @PrimaryGeneratedColumn()
    id: number;

    // Vendedor
    @ManyToOne(() => User)
    usuario: User;

    @Column()
    usuario_id: number;

    // Origen del Negocio
    @ManyToOne(() => Cotizacion)
    cotizacion: Cotizacion;

    @Column({ nullable: true })
    cotizacion_id: number;

    @ManyToOne(() => Cuenta, { nullable: true })
    cuenta: Cuenta;

    @Column({ nullable: true })
    cuenta_id: number;

    // Detalles Financieros
    @Column({ type: 'decimal', precision: 12, scale: 2 })
    monto_base: number; // Monto Neto de la operación

    @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
    porcentaje_comision: number; // Ej: 2.5%

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    monto_comision: number; // El dinero a recibir

    @Column({
        type: 'enum',
        enum: TipoOperacion,
        default: TipoOperacion.ARRIENDO_MENSUAL
    })
    tipo_operacion: TipoOperacion;

    @Column({
        type: 'enum',
        enum: EstadoPagoComision,
        default: EstadoPagoComision.CALCULADA
    })
    estado_pago: EstadoPagoComision;

    // Fechas
    @Column({ type: 'date' })
    fecha_generacion: Date; // Cuando se cerró el negocio

    @Column({ type: 'date', nullable: true })
    fecha_pago_estimada: Date;

    @Column({ type: 'date', nullable: true })
    fecha_liquidacion: Date; // Cuando se le pagó al vendedor

    // Auditoría
    @Column({ type: 'text', nullable: true })
    observaciones: string; // "Penalización por descuento alto" o "Incidencia reportada"

    @Column({ default: false })
    incidencia_reportada: boolean; // Si el vendedor reclamó

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
