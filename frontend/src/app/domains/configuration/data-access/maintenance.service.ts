import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export interface Backup {
    id: string;
    filename: string;
    size: string;
    date: string; // ISO string
    type: 'full' | 'incremental';
    status: 'completed' | 'failed' | 'in_progress';
}

export interface SystemStatus {
    version: string;
    lastUpdate: string;
    maintenanceMode: boolean;
}

export interface DiagnosticCheck {
    name: string;
    status: 'ok' | 'warning' | 'error';
    message: string;
}

@Injectable({
    providedIn: 'root'
})
export class MaintenanceService {
    private apiUrl = `${environment.apiUrl}/maintenance`;
    private configApiUrl = `${environment.apiUrl}/system-config`;

    constructor(private http: HttpClient) { }

    listBackups(): Observable<Backup[]> {
        // Usar el endpoint real de backups
        return this.http.get<any[]>(`${this.configApiUrl}/backups?limit=20`).pipe(
            map(backups => backups.map(b => ({
                id: b.id,
                filename: b.filename,
                size: b.size,
                date: b.createdAt,
                type: b.type as 'full' | 'incremental',
                status: b.status as 'completed' | 'failed' | 'in_progress'
            })))
        );
    }

    createBackup(): Observable<Backup> {
        // Crear backup real
        return this.http.post<any>(`${this.configApiUrl}/backup/create`, { type: 'manual' }).pipe(
            map(b => ({
                id: b.id,
                filename: b.filename,
                size: b.size || '0',
                date: b.createdAt,
                type: 'full' as 'full' | 'incremental',
                status: 'in_progress' as 'completed' | 'failed' | 'in_progress'
            }))
        );
    }

    restoreBackup(id: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/backups/${id}/restore`, {});
    }

    downloadBackup(id: string, filename: string): void {
        // Descargar backup usando el endpoint de system-config
        const url = `${this.configApiUrl}/backup/${id}/download`;
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
    }

    deleteBackup(id: string): Observable<any> {
        // Eliminar backup usando el endpoint de system-config
        return this.http.delete(`${this.configApiUrl}/backup/${id}`);
    }

    getStatus(): Observable<SystemStatus> {
        return this.http.get<SystemStatus>(`${this.apiUrl}/status`);
    }

    setMaintenanceMode(enabled: boolean): Observable<any> {
        return this.http.post(`${this.apiUrl}/mode`, { enabled });
    }

    runDiagnostics(): Observable<DiagnosticCheck[]> {
        return this.http.get<DiagnosticCheck[]>(`${this.apiUrl}/diagnostics`);
    }
}
