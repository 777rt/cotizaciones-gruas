import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../users/user.entity';

export enum TipoAccion {
    LOGIN = 'login',
    LOGOUT = 'logout',
    CREAR = 'crear',
    ACTUALIZAR = 'actualizar',
    ELIMINAR = 'eliminar',
    LEER = 'leer',
    CAMBIO_ROL = 'cambio_rol',
    CAMBIO_ESTADO = 'cambio_estado',
    RESET_PASSWORD = 'reset_password',
    CAMBIO_PERFIL = 'cambio_perfil',
    ACCESO_DENEGADO = 'acceso_denegado',
    ERROR = 'error'
}

export enum ModuloSistema {
    USUARIOS = 'usuarios',
    CLIENTES = 'clientes',
    EQUIPOS = 'equipos',
    COTIZACIONES = 'cotizaciones',
    PROYECTOS = 'proyectos',
    NOTIFICACIONES = 'notificaciones',
    AUTENTICACION = 'autenticacion',
    SISTEMA = 'sistema'
}

@Entity('activity_logs')
@Index(['usuarioId', 'fecha'])
@Index(['tipoAccion', 'fecha'])
@Index(['modulo', 'fecha'])
export class ActivityLog {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'usuario_id', nullable: true })
    usuarioId: number;

    @ManyToOne(() => User, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'usuario_id' })
    usuario: User;

    // Tipo de acción realizada
    @Column({
        name: 'tipo_accion',
        type: 'enum',
        enum: TipoAccion,
        default: TipoAccion.LEER
    })
    tipoAccion: TipoAccion;

    // Descripción de la acción
    @Column()
    accion: string;

    // Módulo del sistema afectado
    @Column({
        type: 'enum',
        enum: ModuloSistema,
        nullable: true
    })
    modulo: ModuloSistema;

    // Detalles adicionales
    @Column({ type: 'text', nullable: true })
    detalles: string;

    // ID del recurso afectado (ej: ID del usuario modificado)
    @Column({ name: 'recurso_id', nullable: true })
    recursoId: number;

    // Tipo de recurso (ej: 'User', 'Client', 'Equipment')
    @Column({ name: 'recurso_tipo', nullable: true })
    recursoTipo: string;

    // Datos antes del cambio (JSON)
    @Column({ type: 'json', nullable: true, name: 'datos_anteriores' })
    datosAnteriores: any;

    // Datos después del cambio (JSON)
    @Column({ type: 'json', nullable: true, name: 'datos_nuevos' })
    datosNuevos: any;

    // Información de contexto
    @Column({ name: 'ip_address', nullable: true })
    ipAddress: string;

    @Column({ name: 'user_agent', type: 'text', nullable: true })
    userAgent: string;

    // Metadatos adicionales
    @Column({ type: 'json', nullable: true })
    metadata: any;

    // Indica si fue exitoso o falló
    @Column({ default: true })
    exitoso: boolean;

    // Mensaje de error si falló
    @Column({ name: 'mensaje_error', type: 'text', nullable: true })
    mensajeError: string;

    @CreateDateColumn({ name: 'fecha' })
    fecha: Date;
}
