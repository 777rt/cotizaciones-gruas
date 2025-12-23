
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, Index } from 'typeorm';
import { Equipo } from '../../equipos/entities/equipo.entity';
import { Centro } from './centro.entity';
import { Almacen } from './almacen.entity';
import { User } from '../../users/user.entity';

export enum TipoMovimiento {
    ENTRADA_COMPRA = '101',      // M-101: Recepción nuevo activo
    TRASLADO_INTERNO = '311',    // M-311: Traslado entre almacenes
    SALIDA_CLIENTE = '601',      // M-601: Despacho a cliente
    AJUSTE_INVENTARIO = '501',   // M-501: Ajuste de inventario (Ganancia)
    SALIDA_AJUSTE = '551',       // M-551: Ajuste de inventario (Pérdida)
}

@Entity('movimientos_inventario')
export class MovimientoInventario {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'anio_fiscal', type: 'int' })
    anioFiscal: number;

    @Column({ name: 'documento_material', length: 20 }) // Generated ID akin to SAP Material Doc
    documentoMaterial: string;

    @Column({
        type: 'enum',
        enum: TipoMovimiento,
    })
    tipoMovimiento: TipoMovimiento;

    @Column({ name: 'equipo_id' })
    @Index()
    equipoId: number;

    @ManyToOne(() => Equipo)
    @JoinColumn({ name: 'equipo_id' })
    equipo: Equipo;

    // Origen
    @Column({ name: 'centro_origen_id', nullable: true })
    centroOrigenId: number;

    @ManyToOne(() => Centro)
    @JoinColumn({ name: 'centro_origen_id' })
    centroOrigen: Centro;

    @Column({ name: 'almacen_origen_id', nullable: true })
    almacenOrigenId: number;

    @ManyToOne(() => Almacen)
    @JoinColumn({ name: 'almacen_origen_id' })
    almacenOrigen: Almacen;

    // Destino
    @Column({ name: 'centro_destino_id', nullable: true })
    centroDestinoId: number;

    @ManyToOne(() => Centro)
    @JoinColumn({ name: 'centro_destino_id' })
    centroDestino: Centro;

    @Column({ name: 'almacen_destino_id', nullable: true })
    almacenDestinoId: number;

    @ManyToOne(() => Almacen)
    @JoinColumn({ name: 'almacen_destino_id' })
    almacenDestino: Almacen;

    @Column({ name: 'usuario_id' })
    usuarioId: number;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'usuario_id' })
    usuario: User;

    @Column({ name: 'referencia_externa', length: 50, nullable: true })
    referenciaExterna: string; // Order Number, Delivery Note, etc.

    @CreateDateColumn({ name: 'fecha_contabilizacion' })
    fechaContabilizacion: Date;
}
