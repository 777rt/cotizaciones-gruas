import { Controller, Get, Query, Param, UseGuards, ParseIntPipe, SetMetadata } from '@nestjs/common';
import { ActivityLogsService, AuditQueryParams } from './activity-logs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TipoAccion, ModuloSistema } from './activity-log.entity';

// Decorator para marcar endpoints como públicos
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Controller('activity-logs')
@UseGuards(JwtAuthGuard)
export class ActivityLogsController {
    constructor(private readonly activityLogsService: ActivityLogsService) { }

    /**
     * GET /activity-logs/recent
     * Obtener logs recientes del sistema
     */
    @Get('recent')
    async getRecentLogs(@Query('limit') limit?: number) {
        return this.activityLogsService.getRecentLogs(limit || 20);
    }

    /**
     * GET /activity-logs/audit
     * Obtener logs con filtros avanzados para auditoría
     * Query params: usuarioId, tipoAccion, modulo, fechaInicio, fechaFin, recursoTipo, exitoso, limit, offset
     */
    @Get('audit')
    async getAuditLogs(
        @Query('usuarioId') usuarioId?: string,
        @Query('tipoAccion') tipoAccion?: TipoAccion,
        @Query('modulo') modulo?: ModuloSistema,
        @Query('fechaInicio') fechaInicio?: string,
        @Query('fechaFin') fechaFin?: string,
        @Query('recursoTipo') recursoTipo?: string,
        @Query('exitoso') exitoso?: string,
        @Query('limit') limit?: string,
        @Query('offset') offset?: string,
    ) {
        const params: AuditQueryParams = {
            usuarioId: usuarioId ? parseInt(usuarioId) : undefined,
            tipoAccion,
            modulo,
            fechaInicio: fechaInicio ? new Date(fechaInicio) : undefined,
            fechaFin: fechaFin ? new Date(fechaFin) : undefined,
            recursoTipo,
            exitoso: exitoso !== undefined ? exitoso === 'true' : undefined,
            limit: limit ? parseInt(limit) : 50,
            offset: offset ? parseInt(offset) : 0,
        };

        return this.activityLogsService.getAuditLogs(params);
    }

    /**
     * GET /activity-logs/access
     * Obtener logs de acceso (login/logout)
     */
    @Get('access')
    async getAccessLogs(
        @Query('usuarioId') usuarioId?: string,
        @Query('tipoAccion') tipoAccion?: TipoAccion,
        @Query('fechaInicio') fechaInicio?: string,
        @Query('fechaFin') fechaFin?: string,
        @Query('limit') limit?: string,
        @Query('offset') offset?: string,
    ) {
        const params: AuditQueryParams = {
            usuarioId: usuarioId ? parseInt(usuarioId) : undefined,
            tipoAccion: tipoAccion || TipoAccion.LOGIN,
            fechaInicio: fechaInicio ? new Date(fechaInicio) : undefined,
            fechaFin: fechaFin ? new Date(fechaFin) : undefined,
            limit: limit ? parseInt(limit) : 50,
            offset: offset ? parseInt(offset) : 0,
        };

        return this.activityLogsService.getAccessLogs(params);
    }

    /**
     * GET /activity-logs/user/:id
     * Obtener historial completo de un usuario
     */
    @Get('user/:id')
    async getUserHistory(
        @Param('id', ParseIntPipe) id: number,
        @Query('limit') limit?: number
    ) {
        return this.activityLogsService.getUserHistory(id, limit || 50);
    }

    /**
     * GET /activity-logs/user/:id/stats
     * Obtener estadísticas de actividad de un usuario
     */
    @Get('user/:id/stats')
    async getUserActivityStats(
        @Param('id', ParseIntPipe) id: number,
        @Query('dias') dias?: number
    ) {
        return this.activityLogsService.getUserActivityStats(id, dias || 30);
    }

    /**
     * GET /activity-logs/resource/:tipo/:id
     * Obtener historial de un recurso específico
     */
    @Get('resource/:tipo/:id')
    async getResourceHistory(
        @Param('tipo') tipo: string,
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.activityLogsService.getResourceHistory(tipo, id);
    }

    /**
     * GET /activity-logs/stats/system
     * Obtener estadísticas generales del sistema
     */
    @Get('stats/system')
    async getSystemStats(@Query('dias') dias?: number) {
        return this.activityLogsService.getSystemStats(dias || 30);
    }

    /**
     * GET /activity-logs/health
     * Endpoint de diagnóstico (SIN AUTENTICACIÓN - SOLO DESARROLLO)
     * TODO: REMOVER EN PRODUCCIÓN
     */
    @Public()  // ← Marca este endpoint como público
    @Get('health')
    async healthCheck() {
        try {
            const recent = await this.activityLogsService.getRecentLogs(5);
            return {
                status: 'ok',
                message: 'Activity logs service is working',
                totalLogs: recent.length,
                recentLogs: recent,
                timestamp: new Date()
            };
        } catch (error) {
            return {
                status: 'error',
                message: error.message,
                stack: error.stack,
                timestamp: new Date()
            };
        }
    }
}
