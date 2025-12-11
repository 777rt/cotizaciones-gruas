import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOptionsWhere } from 'typeorm';
import { ActivityLog, TipoAccion, ModuloSistema } from './activity-log.entity';

export interface LogActionParams {
    usuarioId?: number;
    tipoAccion: TipoAccion;
    accion: string;
    modulo?: ModuloSistema;
    detalles?: string;
    recursoId?: number;
    recursoTipo?: string;
    datosAnteriores?: any;
    datosNuevos?: any;
    ipAddress?: string;
    userAgent?: string;
    metadata?: any;
    exitoso?: boolean;
    mensajeError?: string;
}

export interface AuditQueryParams {
    usuarioId?: number;
    tipoAccion?: TipoAccion;
    modulo?: ModuloSistema;
    fechaInicio?: Date;
    fechaFin?: Date;
    recursoTipo?: string;
    exitoso?: boolean;
    limit?: number;
    offset?: number;
}

@Injectable()
export class ActivityLogsService {
    constructor(
        @InjectRepository(ActivityLog)
        private logsRepository: Repository<ActivityLog>,
    ) { }

    /**
     * Registrar una acción en el sistema
     */
    async logAction(params: LogActionParams): Promise<ActivityLog> {
        const log = this.logsRepository.create({
            usuarioId: params.usuarioId,
            tipoAccion: params.tipoAccion,
            accion: params.accion,
            modulo: params.modulo,
            detalles: params.detalles,
            recursoId: params.recursoId,
            recursoTipo: params.recursoTipo,
            datosAnteriores: params.datosAnteriores,
            datosNuevos: params.datosNuevos,
            ipAddress: params.ipAddress,
            userAgent: params.userAgent,
            metadata: params.metadata,
            exitoso: params.exitoso !== undefined ? params.exitoso : true,
            mensajeError: params.mensajeError,
        });
        return this.logsRepository.save(log);
    }

    /**
     * Método simplificado para compatibilidad con código existente
     */
    async logSimpleAction(usuarioId: number, accion: string, detalles?: string): Promise<ActivityLog> {
        return this.logAction({
            usuarioId,
            tipoAccion: TipoAccion.LEER,
            accion,
            detalles,
        });
    }

    /**
     * Registrar login exitoso
     */
    async logLogin(usuarioId: number, ipAddress?: string, userAgent?: string): Promise<ActivityLog> {
        return this.logAction({
            usuarioId,
            tipoAccion: TipoAccion.LOGIN,
            accion: 'Inicio de sesión',
            modulo: ModuloSistema.AUTENTICACION,
            ipAddress,
            userAgent,
            exitoso: true,
        });
    }

    /**
     * Registrar logout
     */
    async logLogout(usuarioId: number, ipAddress?: string): Promise<ActivityLog> {
        return this.logAction({
            usuarioId,
            tipoAccion: TipoAccion.LOGOUT,
            accion: 'Cierre de sesión',
            modulo: ModuloSistema.AUTENTICACION,
            ipAddress,
            exitoso: true,
        });
    }

    /**
     * Registrar intento de login fallido
     */
    async logFailedLogin(email: string, ipAddress?: string, razon?: string): Promise<ActivityLog> {
        return this.logAction({
            tipoAccion: TipoAccion.ACCESO_DENEGADO,
            accion: `Intento de login fallido: ${email}`,
            modulo: ModuloSistema.AUTENTICACION,
            ipAddress,
            exitoso: false,
            mensajeError: razon || 'Credenciales inválidas',
            metadata: { email },
        });
    }

    /**
     * Registrar cambio de perfil de usuario
     */
    async logProfileChange(
        usuarioId: number,
        recursoId: number,
        datosAnteriores: any,
        datosNuevos: any,
        ipAddress?: string
    ): Promise<ActivityLog> {
        const cambios = this.detectChanges(datosAnteriores, datosNuevos);

        return this.logAction({
            usuarioId,
            tipoAccion: TipoAccion.CAMBIO_PERFIL,
            accion: 'Modificación de perfil de usuario',
            modulo: ModuloSistema.USUARIOS,
            recursoId,
            recursoTipo: 'User',
            datosAnteriores,
            datosNuevos,
            detalles: `Campos modificados: ${cambios.join(', ')}`,
            ipAddress,
        });
    }

    /**
     * Registrar cambio de rol
     */
    async logRoleChange(
        usuarioId: number,
        recursoId: number,
        rolAnterior: string,
        rolNuevo: string,
        ipAddress?: string
    ): Promise<ActivityLog> {
        return this.logAction({
            usuarioId,
            tipoAccion: TipoAccion.CAMBIO_ROL,
            accion: 'Cambio de rol de usuario',
            modulo: ModuloSistema.USUARIOS,
            recursoId,
            recursoTipo: 'User',
            datosAnteriores: { rol: rolAnterior },
            datosNuevos: { rol: rolNuevo },
            detalles: `Rol cambiado de "${rolAnterior}" a "${rolNuevo}"`,
            ipAddress,
        });
    }

    /**
     * Registrar cambio de estado
     */
    async logStatusChange(
        usuarioId: number,
        recursoId: number,
        estadoAnterior: string,
        estadoNuevo: string,
        ipAddress?: string
    ): Promise<ActivityLog> {
        return this.logAction({
            usuarioId,
            tipoAccion: TipoAccion.CAMBIO_ESTADO,
            accion: 'Cambio de estado de usuario',
            modulo: ModuloSistema.USUARIOS,
            recursoId,
            recursoTipo: 'User',
            datosAnteriores: { estado: estadoAnterior },
            datosNuevos: { estado: estadoNuevo },
            detalles: `Estado cambiado de "${estadoAnterior}" a "${estadoNuevo}"`,
            ipAddress,
        });
    }

    /**
     * Registrar reset de contraseña
     */
    async logPasswordReset(
        usuarioId: number,
        recursoId: number,
        ipAddress?: string
    ): Promise<ActivityLog> {
        return this.logAction({
            usuarioId,
            tipoAccion: TipoAccion.RESET_PASSWORD,
            accion: 'Reseteo de contraseña',
            modulo: ModuloSistema.USUARIOS,
            recursoId,
            recursoTipo: 'User',
            detalles: 'Contraseña reseteada',
            ipAddress,
        });
    }

    /**
     * Obtener logs con filtros avanzados
     */
    async getAuditLogs(params: AuditQueryParams): Promise<{ logs: ActivityLog[], total: number }> {
        const where: FindOptionsWhere<ActivityLog> = {};

        if (params.usuarioId) where.usuarioId = params.usuarioId;
        if (params.tipoAccion) where.tipoAccion = params.tipoAccion;
        if (params.modulo) where.modulo = params.modulo;
        if (params.recursoTipo) where.recursoTipo = params.recursoTipo;
        if (params.exitoso !== undefined) where.exitoso = params.exitoso;

        if (params.fechaInicio && params.fechaFin) {
            where.fecha = Between(params.fechaInicio, params.fechaFin);
        }

        const [logs, total] = await this.logsRepository.findAndCount({
            where,
            relations: ['usuario'],
            order: { fecha: 'DESC' },
            take: params.limit || 50,
            skip: params.offset || 0,
        });

        return { logs, total };
    }

    /**
     * Obtener logs recientes
     */
    async getRecentLogs(limit: number = 10): Promise<ActivityLog[]> {
        return this.logsRepository.find({
            take: limit,
            order: { fecha: 'DESC' },
            relations: ['usuario'],
        });
    }

    /**
     * Obtener historial de un usuario específico
     */
    async getUserHistory(usuarioId: number, limit: number = 50): Promise<ActivityLog[]> {
        return this.logsRepository.find({
            where: { usuarioId },
            order: { fecha: 'DESC' },
            take: limit,
            relations: ['usuario'],
        });
    }

    /**
     * Obtener historial de un recurso específico
     */
    async getResourceHistory(recursoTipo: string, recursoId: number): Promise<ActivityLog[]> {
        return this.logsRepository.find({
            where: { recursoTipo, recursoId },
            order: { fecha: 'DESC' },
            relations: ['usuario'],
        });
    }

    /**
     * Estadísticas de actividad de un usuario
     */
    async getUserActivityStats(usuarioId: number, dias: number = 30): Promise<any> {
        const fechaInicio = new Date();
        fechaInicio.setDate(fechaInicio.getDate() - dias);

        const logs = await this.logsRepository.find({
            where: {
                usuarioId,
                fecha: Between(fechaInicio, new Date()),
            },
        });

        // Contar por tipo de acción
        const porTipoAccion = logs.reduce((acc, log) => {
            acc[log.tipoAccion] = (acc[log.tipoAccion] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Contar por módulo
        const porModulo = logs.reduce((acc, log) => {
            if (log.modulo) {
                acc[log.modulo] = (acc[log.modulo] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);

        // Actividad por día
        const actividadPorDia = logs.reduce((acc, log) => {
            const fecha = log.fecha.toISOString().split('T')[0];
            acc[fecha] = (acc[fecha] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return {
            totalAcciones: logs.length,
            porTipoAccion,
            porModulo,
            actividadPorDia,
            ultimaActividad: logs[0]?.fecha || null,
        };
    }

    /**
     * Estadísticas generales del sistema
     */
    async getSystemStats(dias: number = 30): Promise<any> {
        const fechaInicio = new Date();
        fechaInicio.setDate(fechaInicio.getDate() - dias);

        const logs = await this.logsRepository.find({
            where: {
                fecha: Between(fechaInicio, new Date()),
            },
            relations: ['usuario'],
        });

        const usuariosActivos = new Set(logs.map(log => log.usuarioId)).size;
        const totalAcciones = logs.length;
        const accionesExitosas = logs.filter(log => log.exitoso).length;
        const accionesFallidas = logs.filter(log => !log.exitoso).length;

        // Top usuarios más activos
        const actividadPorUsuario = logs.reduce((acc, log) => {
            if (log.usuarioId) {
                acc[log.usuarioId] = (acc[log.usuarioId] || 0) + 1;
            }
            return acc;
        }, {} as Record<number, number>);

        const topUsuarios = Object.entries(actividadPorUsuario)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 10)
            .map(([usuarioId, count]) => ({
                usuarioId: parseInt(usuarioId),
                acciones: count,
            }));

        return {
            periodo: `${dias} días`,
            usuariosActivos,
            totalAcciones,
            accionesExitosas,
            accionesFallidas,
            tasaExito: totalAcciones > 0 ? (accionesExitosas / totalAcciones * 100).toFixed(2) : 0,
            topUsuarios,
        };
    }

    /**
     * Detectar cambios entre dos objetos
     */
    private detectChanges(anterior: any, nuevo: any): string[] {
        if (!anterior || !nuevo) return [];

        const cambios: string[] = [];
        const todasLasClaves = new Set([
            ...Object.keys(anterior),
            ...Object.keys(nuevo),
        ]);

        for (const clave of todasLasClaves) {
            // Ignorar campos sensibles
            if (clave === 'password' || clave === 'actualizadoEn') continue;

            if (anterior[clave] !== nuevo[clave]) {
                cambios.push(clave);
            }
        }

        return cambios;
    }

    /**
     * Obtener logs de acceso (login/logout)
     */
    async getAccessLogs(params: AuditQueryParams): Promise<{ logs: ActivityLog[], total: number }> {
        const where: FindOptionsWhere<ActivityLog> = {
            tipoAccion: params.tipoAccion || TipoAccion.LOGIN,
        };

        if (params.usuarioId) where.usuarioId = params.usuarioId;
        if (params.fechaInicio && params.fechaFin) {
            where.fecha = Between(params.fechaInicio, params.fechaFin);
        }

        const [logs, total] = await this.logsRepository.findAndCount({
            where,
            relations: ['usuario'],
            order: { fecha: 'DESC' },
            take: params.limit || 50,
            skip: params.offset || 0,
        });

        return { logs, total };
    }
}

