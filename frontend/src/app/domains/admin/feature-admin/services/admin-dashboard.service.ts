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
    // Basic Metrics
    totalUsers: number;
    totalQuotes: number;
    totalEquipment: number;
    totalClients: number;

    // Executive KPIs
    executiveKPIs: any; // Full object from DashboardService

    // Economic Indicators
    economic?: any;

    // UI specific
    recentActivity: Array<{
        icon: string;
        description: string;
        timestamp: string;
        type: string;
    }>;
    lastUpdate: Date;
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
            userStats: this.usersService.getDashboardStats().pipe(catchError(() => of({ totalUsers: 0 }))),
            executiveKPIs: this.dashboardService.getExecutiveKPIs().pipe(catchError(() => of(null))),
            logs: this.logsService.getRecentLogs(10).pipe(catchError(() => of([]))),
            economic: this.dashboardService.getEconomicIndicators().pipe(catchError(() => of(null)))
        }).pipe(
            map(({ userStats, executiveKPIs, logs, economic }) => {
                // Map logs to UI activity
                const recentActivity = logs.map((log: any) => ({
                    icon: this.getIconForActionType(log.tipoAccion),
                    description: `${log.accion}: ${log.detalles || ''}`,
                    timestamp: new Date(log.fecha).toLocaleString(),
                    type: log.tipoAccion
                }));

                return {
                    totalUsers: userStats.totalUsers || 0,
                    totalQuotes: executiveKPIs?.commercial?.cotizacionesMes || 0,
                    totalEquipment: executiveKPIs?.inventory?.totalEquipos || 0,
                    totalClients: executiveKPIs?.clients?.totalClientes || 0,
                    executiveKPIs: executiveKPIs,
                    economic: economic,
                    recentActivity: recentActivity.slice(0, 8),
                    lastUpdate: new Date()
                };
            })
        );
    }

    private getIconForActionType(type: string): string {
        const iconMap: Record<string, string> = {
            'crear': 'add_circle',
            'actualizar': 'edit',
            'eliminar': 'delete',
            'login': 'login',
            'logout': 'logout',
            'cambio_estado': 'sync_alt',
            'cambio_rol': 'admin_panel_settings'
        };
        return iconMap[type] || 'info';
    }
}
