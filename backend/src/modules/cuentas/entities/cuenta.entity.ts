import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Client } from '../../clients/entities/client.entity';
import { User } from '../../users/user.entity';

export enum EstadoCuenta {
    EN_COTIZACION = 'en_cotizacion',
    ACTIVO = 'activo',
    FINALIZADO = 'finalizado',
    EN_MORA = 'en_mora',
}

@Entity('cuentas')
export class Cuenta {
    @PrimaryGeneratedColumn()
    id: number;

    // Relación con Cliente
    @ManyToOne(() => Client, { nullable: false })
    @JoinColumn({ name: 'cliente_id' })
    cliente: Client;

    @Column()
    cliente_id: number;

    // Campos Generales
    @Column({ name: 'nombre_proyecto', length: 200 })
    nombreProyecto: string;

    @Column({ name: 'direccion_obra', length: 255 })
    direccionObra: string;

    @Column({
        type: 'enum',
        enum: EstadoCuenta,
        default: EstadoCuenta.EN_COTIZACION,
        name: 'estado_comercial'
    })
    estadoComercial: EstadoCuenta;

    // Ejecutivo asignado
    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'ejecutivo_id' })
    ejecutivo: User;

    @Column({ nullable: true })
    ejecutivo_id: number;

    // Geolocalización
    @Column('decimal', { precision: 10, scale: 6, nullable: true })
    latitud: number;

    @Column('decimal', { precision: 10, scale: 6, nullable: true })
    longitud: number;

    // Contactos de Obra
    @Column({ name: 'contacto_admin_nombre', length: 150, nullable: true })
    contactoAdminNombre: string;

    @Column({ name: 'contacto_admin_telefono', length: 50, nullable: true })
    contactoAdminTelefono: string;

    @Column({ name: 'contacto_jefe_nombre', length: 150, nullable: true })
    contactoJefeNombre: string;

    @Column({ name: 'contacto_jefe_telefono', length: 50, nullable: true })
    contactoJefeTelefono: string;

    // Variables Técnicas del Sitio
    @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'resistencia_terreno', comment: 'ton/m2' })
    resistenciaTerreno: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'potencia_electrica', comment: 'kVA' })
    potenciaElectrica: number;

    @Column({ type: 'text', nullable: true, comment: 'Obstaculos y radio de giro' })
    obstaculos: string;

    @Column({ length: 50, nullable: true, name: 'velocidad_viento', comment: 'Zona climatica NCh 2431' })
    velocidadViento: string;

    // Configuración Máquina Solicitada
    @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'altura_gancho' })
    alturaGancho: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'longitud_pluma' })
    longitudPluma: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'carga_punta' })
    cargaPunta: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'carga_maxima' })
    cargaMaxima: number;

    // Documentos (Paths)
    @Column({ name: 'cert_mecanica_suelos', nullable: true })
    certMecanicaSuelos: string;

    @Column({ name: 'plano_emplazamiento', nullable: true })
    planoEmplazamiento: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
