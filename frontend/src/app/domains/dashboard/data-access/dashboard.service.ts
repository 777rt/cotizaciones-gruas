import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

// ========================================
// INTERFACES
// ========================================

export interface CommercialKPIs {
    pipelineValue: number;
    winRate: number;
    cotizacionesMes: number;
    ticketPromedio: number;
    tiempoPromedioCierre: number;
    tendenciaMensual: number;
    valorEnRiesgo: number;
    tasaRespuesta: number;
    statusDistribution: {
        borrador: number;
        enEvaluacion: number;
        validada: number;
        generada: number;
        negociacion: number;
        aprobada: number;
        rechazada: number;
    };
    conversionFunnel: {
        borrador: number;
        enEvaluacion: number;
        generada: number;
        aprobada: number;
    };
}

export interface InventoryKPIs {
    totalEquipos: number;
    disponibles: number;
    enMantenimiento: number;
    fueraServicio: number;
    enBaja: number;
    disponiblesComercial: number;
    reservados: number;
    comprometidos: number;
    tasaUtilizacion: number;
    valorTotalInventario: number;
    edadPromedioAnios: number;
    costoMantenimientoMensual: number;
    distribucionTipo: {
        gruaTorre: number;
        gruaMovil: number;
        pluma: number;
        equipoApoyo: number;
        otro: number;
    };
}

export interface LogisticsKPIs {
    equiposComprometidos: number;
    equiposReservados: number;
    entregasPendientes: number;
    otif: number;
    tiempoPromedioMontaje: number;
    excepcionesActivas: number;
    certificacionesPorVencer: number;
}

export interface FinancialKPIs {
    revenueMensual: number;
    margenPromedio: number;
    forecastMensual: number;
    cuentasPorCobrar: number;
    dso: number;
}

export interface ClientKPIs {
    totalClientes: number;
    clientesActivos: number;
    clientesInactivos: number;
    topClientes: Array<{
        id: number;
        nombre: string;
        valor: number;
    }>;
    tasaRetencion: number;
    valorPromedioPorCliente: number;
}

export interface Alert {
    type: 'error' | 'warning' | 'info';
    category: 'commercial' | 'inventory' | 'logistics' | 'financial';
    title: string;
    message: string;
    count: number;
    priority: 'low' | 'medium' | 'high';
}

export interface EconomicIndicators {
    uf: Array<{ fecha: string; valor: number }>;
    dolar: Array<{ fecha: string; valor: number }>;
    euro: Array<{ fecha: string; valor: number }>;
}

export interface ExecutiveKPIs {
    commercial: CommercialKPIs;
    inventory: InventoryKPIs;
    logistics: LogisticsKPIs;
    financial: FinancialKPIs;
    clients: ClientKPIs;
    economic?: EconomicIndicators;
    alerts: Alert[];
    timestamp: Date;
}

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private apiUrl = `${environment.apiUrl}/dashboard`;
    private indicatorsUrl = `${environment.apiUrl}/indicadores`;

    constructor(private http: HttpClient) { }

    getExecutiveKPIs(): Observable<ExecutiveKPIs> {
        return this.http.get<ExecutiveKPIs>(`${this.apiUrl}/executive-kpis`);
    }

    getEconomicIndicators(): Observable<EconomicIndicators> {
        return this.http.get<EconomicIndicators>(this.indicatorsUrl);
    }

    getCommercialStats(): Observable<CommercialKPIs> {
        return this.http.get<CommercialKPIs>(`${this.apiUrl}/commercial-stats`);
    }

    getInventoryStats(): Observable<InventoryKPIs> {
        return this.http.get<InventoryKPIs>(`${this.apiUrl}/inventory-stats`);
    }

    getLogisticsStats(): Observable<LogisticsKPIs> {
        return this.http.get<LogisticsKPIs>(`${this.apiUrl}/logistics-stats`);
    }

    getFinancialStats(): Observable<FinancialKPIs> {
        return this.http.get<FinancialKPIs>(`${this.apiUrl}/financial-stats`);
    }

    getClientStats(): Observable<ClientKPIs> {
        return this.http.get<ClientKPIs>(`${this.apiUrl}/client-stats`);
    }

    getPipelineDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/pipeline-detail`);
    }

    getWinRateDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/win-rate-detail`);
    }

    getMonthlyQuotationsDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/monthly-quotations-detail`);
    }

    getAverageTicketDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/average-ticket-detail`);
    }

    getMonthlyRevenueDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/monthly-revenue-detail`);
    }

    getAverageMarginDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/average-margin-detail`);
    }

    getMonthlyForecastDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/monthly-forecast-detail`);
    }

    getAccountsReceivableDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/accounts-receivable-detail`);
    }

    getDSODetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/dso-detail`);
    }

    getTotalEquipmentDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/total-equipment-detail`);
    }

    getAvailableEquipmentDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/available-equipment-detail`);
    }

    getMaintenanceEquipmentDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/maintenance-equipment-detail`);
    }

    getReservedEquipmentDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/reserved-equipment-detail`);
    }

    getPendingDeliveriesDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/pending-deliveries-detail`);
    }

    getOTIFDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/otif-detail`);
    }

    getAverageAssemblyTimeDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/average-assembly-time-detail`);
    }

    getActiveExceptionsDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/active-exceptions-detail`);
    }

    getTotalClientsDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/total-clients-detail`);
    }

    getActiveClientsDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/active-clients-detail`);
    }

    getRetentionRateDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/retention-rate-detail`);
    }

    getAvgClientValueDetail(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/avg-client-value-detail`);
    }

    getCriticalAlerts(): Observable<Alert[]> {
        return this.http.get<Alert[]>(`${this.apiUrl}/critical-alerts`);
    }
}
