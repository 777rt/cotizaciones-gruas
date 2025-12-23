
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface KPI {
    value: number;
    trend?: number;
    target?: number;
    unit?: string;
    details?: string;
    satisfaction?: number;
}

export interface KPIResponse {
    otif: KPI;
    cycleTime: KPI;
    exceptions: KPI;
    rma: KPI;
}

export interface Shipment {
    id: string;
    client: string;
    status: 'EN_RUTA' | 'RETRASADO' | 'ENTREGADO' | 'PENDIENTE';
    eta: string;
    progress: number;
    currentStage: string;
    type: 'standard' | 'warning' | 'success';
    exception?: string;
    alert?: string;
    pod?: boolean;
}

export interface ATPResponse {
    sku: string;
    strategy: 'push' | 'pull';
    onHand: number;
    supply: number;
    committed: number;
    forecast: number;
    atpTotal: number;
    canPromise: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class LogisticsService {
    private apiUrl = `${environment.apiUrl}/logistics`;

    constructor(private http: HttpClient) { }

    getKPIs(): Observable<KPIResponse> {
        return this.http.get<KPIResponse>(`${this.apiUrl}/kpis`);
    }

    getShipments(filter?: string): Observable<Shipment[]> {
        return this.http.get<Shipment[]>(`${this.apiUrl}/shipments`, { params: filter ? { filter } : {} });
    }

    calculateATP(sku: string, strategy: 'push' | 'pull'): Observable<ATPResponse> {
        return this.http.get<ATPResponse>(`${this.apiUrl}/atp/${sku}`, { params: { strategy } });
    }

    resolveException(id: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/exceptions/${id}/resolve`, {});
    }
}
