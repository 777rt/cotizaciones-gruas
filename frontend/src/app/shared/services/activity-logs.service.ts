import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ActivityLog {
    id: number;
    usuarioId: number;
    usuario?: {
        id: number;
        nombre: string;
        apellido: string;
        email: string;
        nombre_usuario?: string;
        foto_perfil?: string;
    };
    tipoAccion: string;
    accion: string;
    modulo?: string;
    detalles?: string;
    recursoId?: number;
    recursoTipo?: string;
    ipAddress?: string;
    userAgent?: string;
    exitoso: boolean;
    mensajeError?: string;
    fecha: string;
}

@Injectable({
    providedIn: 'root'
})
export class ActivityLogsService {
    private apiUrl = `${environment.apiUrl}/activity-logs`;

    constructor(private http: HttpClient) { }

    getRecentLogs(limit: number = 10): Observable<ActivityLog[]> {
        return this.http.get<ActivityLog[]>(`${this.apiUrl}/recent?limit=${limit}`);
    }
}
