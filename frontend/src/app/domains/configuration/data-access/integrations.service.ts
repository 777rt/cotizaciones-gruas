import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface IntegrationConfig {
    id: number;
    systemName: string;
    endpointUrl: string;
    type: string;
    isActive: boolean;
    syncIntervalSeconds: number;
    lastSyncStatus: string;
    lastSyncAt: string;
}

export interface IntegrationLog {
    id: string;
    systemName: string;
    action: string;
    status: string;
    details: string;
    latencyMs: number;
    timestamp: string;
}

@Injectable({
    providedIn: 'root'
})
export class IntegrationsService {
    private apiUrl = `${environment.apiUrl}/integrations`;

    constructor(private http: HttpClient) { }

    getConfig(): Observable<IntegrationConfig[]> { return this.http.get<IntegrationConfig[]>(`${this.apiUrl}/config`); }
    saveConfig(data: Partial<IntegrationConfig>): Observable<IntegrationConfig> { return this.http.post<IntegrationConfig>(`${this.apiUrl}/config`, data); }

    getLogs(): Observable<IntegrationLog[]> { return this.http.get<IntegrationLog[]>(`${this.apiUrl}/logs`); }
    triggerSync(system: string): Observable<any> { return this.http.post(`${this.apiUrl}/trigger/${system}`, {}); }
}
