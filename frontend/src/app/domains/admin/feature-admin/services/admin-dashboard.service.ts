import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of, catchError } from 'rxjs';
import { UsersService } from '@app/domains/iam/data-access/users.service';
import { ActivityLogsService } from '@app/domains/shared/data-access/activity-logs.service';
import { DashboardService } from '@app/domains/dashboard/data-access/dashboard.service';

// --- Interfaces ---

export interface DashboardKPIs {
    activeQuotes: { count: number; changePercent: number };
    stoppedQuotes: { count: number; bottleneckStage: string };
    activeUsers: number;
    pendingDocs: { count: number; critical: number };
    errorLogs24h: number;
}

export interface WorkflowStageData {
    stage: string;
    count: number;
}

export interface StageTimeData {
    stage: string;
    days: number;
}

export interface ApprovalRateData {
    approved: number;
    returned: number;
    rejected: number;
}

export interface RecentAction {
    id: number;
    description: string;
    timestamp: string;
    user: string;
    type: 'upload' | 'edit' | 'status' | 'approve' | 'reject' | 'other';
}

export interface SystemAlert {
    id: number;
    level: 'critical' | 'warning';
    message: string;
    timestamp: string;
}

export interface SystemLog {
    id: number;
    event: string;
    type: 'config' | 'error' | 'security' | 'integration' | 'other';
    user: string;
    timestamp: string;
}

export interface PendingDocument {
    id: number;
    name: string;
    area: string;
    stage: string;
    quoteId: string;
    daysPending: number;
}

export interface DashboardData {
    kpis: DashboardKPIs;
    workflowChart: WorkflowStageData[];
    stageTimeChart: StageTimeData[];
    approvalRate: ApprovalRateData;
    recentActions: RecentAction[];
    systemAlerts: SystemAlert[];
    systemLogs: SystemLog[];
    pendingDocuments: PendingDocument[];
    // Propiedades adicionales para home-admin
    totalUsers?: number;
    totalQuotes?: number;
    totalEquipment?: number;
    totalClients?: number;
    recentActivity?: Array<{
        icon: string;
        description: string;
        timestamp: string;
        type: string;
    }>;
    lastUpdate?: Date;
}

@Injectable({
    providedIn: 'root'
})
export class AdminDashboardService {

    constructor(
        private usersService: UsersService,
        private logsService: ActivityLogsService,
        private dashboardService: DashboardService
    ) { }

    getDashboardData(): Observable<DashboardData> {
        return forkJoin({
            userStats: this.usersService.getDashboardStats().pipe(
                catchError(err => {
                    console.error('Error fetching user stats:', err);
                    return of({
                        totalUsers: 0,
                        activeUsers: { daily: 0, weekly: 0, monthly: 0 },
                        growthRate: 0,
                        newVsRecurring: { new: 0, recurring: 0 },
                        trendData: []
                    });
                })
            ),
            executiveKPIs: this.dashboardService.getExecutiveKPIs().pipe(
                catchError(err => {
                    console.error('Error fetching executive KPIs:', err);
                    return of(null);
                })
            ),
            logs: this.logsService.getRecentLogs(20).pipe(
                catchError(err => {
                    console.error('Error fetching logs:', err);
                    return of([]); // Return empty array on error
                })
            )
        }).pipe(
            map(({ userStats, executiveKPIs, logs }) => {
                // Map logs to RecentAction
                const recentActions: RecentAction[] = logs.map((log: any) => {
                    let type: 'upload' | 'edit' | 'status' | 'approve' | 'reject' | 'other' = 'other';

                    switch (log.tipoAccion) {
                        case 'crear': type = 'upload'; break;
                        case 'actualizar':
                        case 'cambio_perfil':
                            type = 'edit'; break;
                        case 'cambio_estado':
                        case 'cambio_rol':
                            type = 'status'; break;
                        case 'aprobar': type = 'approve'; break; // Assuming 'aprobar' exists or mapped
                        case 'rechazar':
                        case 'eliminar':
                            type = 'reject'; break;
                        case 'login':
                        case 'logout':
                            type = 'other'; break;
                        default: type = 'other';
                    }

                    return {
                        id: log.id,
                        description: `${log.accion}: ${log.detalles || ''}`,
                        timestamp: new Date(log.fecha).toLocaleString(),
                        user: log.usuario?.nombre_usuario || 'Sistema',
                        type: type
                    };
                });

                // Fake System Logs from generic logs for now, or just empty
                const systemLogs: SystemLog[] = logs.slice(0, 5).map((log: any) => ({
                    id: log.id,
                    event: log.accion,
                    type: 'security' as const,
                    user: log.usuario?.nombre_usuario || 'Sistema',
                    timestamp: new Date(log.fecha).toLocaleString()
                }));

                // Map logs to recentActivity format
                const recentActivity = recentActions.slice(0, 5).map(action => ({
                    icon: this.getIconForActionType(action.type),
                    description: action.description,
                    timestamp: action.timestamp,
                    type: action.type
                }));

                return {
                    kpis: {
                        activeQuotes: { count: executiveKPIs?.commercial?.cotizacionesMes || 0, changePercent: executiveKPIs?.commercial?.tendenciaMensual || 0 },
                        stoppedQuotes: { count: executiveKPIs?.commercial?.valorEnRiesgo || 0, bottleneckStage: '-' },
                        activeUsers: userStats.totalUsers || 0,
                        pendingDocs: { count: executiveKPIs?.logistics?.entregasPendientes || 0, critical: 0 },
                        errorLogs24h: 0
                    },
                    workflowChart: [],
                    stageTimeChart: [],
                    approvalRate: {
                        approved: executiveKPIs?.commercial?.statusDistribution?.aprobada || 0,
                        returned: 0,
                        rejected: executiveKPIs?.commercial?.statusDistribution?.rechazada || 0
                    },
                    recentActions: recentActions.slice(0, 10),
                    systemAlerts: [],
                    systemLogs: systemLogs,
                    pendingDocuments: [],
                    // Propiedades reales para home-admin
                    totalUsers: userStats.totalUsers || 0,
                    totalQuotes: executiveKPIs?.commercial?.cotizacionesMes || 0,
                    totalEquipment: executiveKPIs?.inventory?.totalEquipos || 0,
                    totalClients: executiveKPIs?.clients?.totalClientes || 0,
                    recentActivity: recentActivity,
                    lastUpdate: new Date()
                };
            })
        );
    }

    private getIconForActionType(type: string): string {
        const iconMap: Record<string, string> = {
            'upload': 'upload',
            'edit': 'edit',
            'status': 'exchange-alt',
            'approve': 'check-circle',
            'reject': 'times-circle',
            'other': 'info-circle'
        };
        return iconMap[type] || 'info-circle';
    }
}
