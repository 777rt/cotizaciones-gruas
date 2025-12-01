import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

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
    type: 'upload' | 'edit' | 'status' | 'approve' | 'reject';
}

export interface SystemAlert {
    id: number;
    level: 'critical' | 'warning'; // red | yellow
    message: string;
    timestamp: string;
}

export interface SystemLog {
    id: number;
    event: string;
    type: 'config' | 'error' | 'security' | 'integration';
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

    constructor() { }

    getDashboardData(): Observable<DashboardData> {
        // Mock Data simulating a real complex environment
        const data: DashboardData = {
            kpis: {
                activeQuotes: { count: 42, changePercent: 15 },
                stoppedQuotes: { count: 8, bottleneckStage: 'Oficina Técnica' },
                activeUsers: 14,
                pendingDocs: { count: 23, critical: 5 },
                errorLogs24h: 3
            },
            workflowChart: [
                { stage: 'Comercial 1', count: 10 },
                { stage: 'Oficina Técnica', count: 15 }, // Bottleneck
                { stage: 'Comercial 2', count: 5 },
                { stage: 'Finanzas', count: 3 },
                { stage: 'Gerencia', count: 2 },
                { stage: 'Logística', count: 4 },
                { stage: 'Prevención', count: 1 },
                { stage: 'Operadores', count: 2 }
            ],
            stageTimeChart: [
                { stage: 'Comercial 1', days: 2 },
                { stage: 'Oficina Técnica', days: 5.5 }, // High
                { stage: 'Finanzas', days: 1 },
                { stage: 'Gerencia', days: 3 }
            ],
            approvalRate: {
                approved: 65,
                returned: 25,
                rejected: 10
            },
            recentActions: [
                { id: 1, description: 'Oficina Técnica subió documento "Plano de Izaje"', timestamp: 'Hace 10 min', user: 'Carlos Ing', type: 'upload' },
                { id: 2, description: 'Comercial ajustó precio UF → UF hoy', timestamp: 'Hace 30 min', user: 'Ana Ventas', type: 'edit' },
                { id: 3, description: 'Finanzas devolvió cotización #COT-99', timestamp: 'Hace 1 hora', user: 'Pedro Fin', type: 'status' },
                { id: 4, description: 'Gerencia aprobó cotización #234', timestamp: 'Hace 2 horas', user: 'Roberto CEO', type: 'approve' }
            ],
            systemAlerts: [
                { id: 1, level: 'critical', message: 'Cotización #COT-102 detenida en "Oficina Técnica" por 5 días', timestamp: 'Hace 1 hora' },
                { id: 2, level: 'warning', message: 'Archivo "contrato.pdf" rechazado por formato incorrecto', timestamp: 'Hace 2 horas' },
                { id: 3, level: 'critical', message: 'Error al subir documentos en módulo Logística', timestamp: 'Hace 3 horas' },
                { id: 4, level: 'warning', message: 'Usuario "j.doe" con rol mal asignado', timestamp: 'Ayer' },
                { id: 5, level: 'critical', message: 'UF no actualizada en 48 horas', timestamp: 'Ayer' }
            ],
            systemLogs: [
                { id: 1, event: 'Cambio de configuración: Tiempos máximos', type: 'config', user: 'Admin', timestamp: 'Hoy 09:00' },
                { id: 2, event: 'Error técnico: Timeout API Monedas', type: 'error', user: 'System', timestamp: 'Hoy 08:30' },
                { id: 3, event: 'Cambio de rol: Usuario ID 45 a "Supervisor"', type: 'security', user: 'Admin', timestamp: 'Ayer 18:00' },
                { id: 4, event: 'Eliminación de usuario: ID 33', type: 'security', user: 'Admin', timestamp: 'Ayer 17:45' },
                { id: 5, event: 'Fallo de integración: Excel Costos', type: 'integration', user: 'System', timestamp: 'Ayer 14:20' }
            ],
            pendingDocuments: [
                { id: 1, name: 'Plano de Rigging', area: 'Oficina Técnica', stage: 'Revisión', quoteId: 'COT-105', daysPending: 3 },
                { id: 2, name: 'Certificado de Operador', area: 'Prevención', stage: 'Validación', quoteId: 'COT-108', daysPending: 1 },
                { id: 3, name: 'Excel de Costos', area: 'Finanzas', stage: 'Carga', quoteId: 'COT-110', daysPending: 4 },
                { id: 4, name: 'Permiso Municipal', area: 'Logística', stage: 'Trámite', quoteId: 'COT-102', daysPending: 7 }
            ]
        };

        return of(data).pipe(delay(800)); // Simulate network
    }
}
