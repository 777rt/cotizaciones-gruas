import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of, catchError } from 'rxjs';
import { UsersService } from '@app/domains/iam/data-access/users.service';
import { ActivityLogsService } from '@app/domains/shared/data-access/activity-logs.service';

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
}

@Injectable({
    providedIn: 'root'
})
export class AdminDashboardService {

    constructor(
        private usersService: UsersService,
        private logsService: ActivityLogsService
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
            logs: this.logsService.getRecentLogs(20).pipe(
                catchError(err => {
                    console.error('Error fetching logs:', err);
                    return of([]); // Return empty array on error
                })
            )
        }).pipe(
            map(({ userStats, logs }) => {
                // Map logs to RecentAction
                const recentActions: RecentAction[] = logs.map((log: any) => ({
                    id: log.id,
                    description: `${log.accion}: ${log.detalles || ''}`,
                    timestamp: new Date(log.fecha).toLocaleString(),
                    user: log.usuario?.nombre_usuario || 'Sistema',
                    type: 'other' as const
                }));

                // Fake System Logs from generic logs for now, or just empty
                const systemLogs: SystemLog[] = logs.slice(0, 5).map((log: any) => ({
                    id: log.id,
                    event: log.accion,
                    type: 'security' as const,
                    user: log.usuario?.nombre_usuario || 'Sistema',
                    timestamp: new Date(log.fecha).toLocaleString()
                }));

                return {
                    kpis: {
                        activeQuotes: { count: 0, changePercent: 0 },
                        stoppedQuotes: { count: 0, bottleneckStage: '-' },
                        activeUsers: userStats.totalUsers, // Use total users as active users proxy or activeUsers.monthly
                        pendingDocs: { count: 0, critical: 0 },
                        errorLogs24h: 0
                    },
                    workflowChart: [],
                    stageTimeChart: [],
                    approvalRate: {
                        approved: 0,
                        returned: 0,
                        rejected: 0
                    },
                    recentActions: recentActions.slice(0, 10),
                    systemAlerts: [],
                    systemLogs: systemLogs,
                    pendingDocuments: []
                };
            })
        );
    }
}
