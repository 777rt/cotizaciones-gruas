import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export interface ActividadCRM {
    id: number;
    tipo: 'recordatorio' | 'visita_obra' | 'llamada' | 'reunion' | 'email' | 'propuesta';
    titulo: string;
    descripcion?: string;
    fechaProgramada: Date;
    fechaRealizada?: Date;
    estado: 'pendiente' | 'completada' | 'vencida' | 'cancelada';
    prioridad: 'baja' | 'media' | 'alta' | 'urgente';
    cotizacionId?: number;
    clienteId?: number;
    obraId?: number;
    equipoId?: number;
    asignadoA?: string;
    creadoPor?: string;
    ubicacion?: string;
    duracionEstimada?: number;
    participantes?: string[];
    resultadoVisita?: any;
    googleCalendarEventId?: string;
    outlookEventId?: string;
    sincronizado?: boolean;
    ultimaSincronizacion?: Date;
}

export interface RecordatorioAutomatico {
    id: number;
    tipo: 'seguimiento_cotizacion' | 'vencimiento_propuesta' | 'visita_pendiente';
    cotizacionId?: number;
    mensaje: string;
    fechaGeneracion: Date;
    horasDesdeEvento: number;
    accionSugerida: string;
    prioridad: 'baja' | 'media' | 'alta';
    leido: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ActividadesCrmService {
    private apiUrl = `${environment.apiUrl}/actividades-crm`;
    private actividadesSubject = new BehaviorSubject<ActividadCRM[]>([]);
    private recordatoriosSubject = new BehaviorSubject<RecordatorioAutomatico[]>([]);

    actividades$ = this.actividadesSubject.asObservable();
    recordatorios$ = this.recordatoriosSubject.asObservable();

    constructor(private http: HttpClient) {
        this.cargarActividades();
        this.cargarRecordatorios();
    }

    // ========== ACTIVIDADES ==========

    cargarActividades(): void {
        this.http.get<ActividadCRM[]>(`${this.apiUrl}/actividades`)
            .pipe(
                tap(actividades => {
                    // Convertir fechas de string a Date
                    actividades.forEach(a => {
                        a.fechaProgramada = new Date(a.fechaProgramada);
                        if (a.fechaRealizada) a.fechaRealizada = new Date(a.fechaRealizada);
                        if (a.ultimaSincronizacion) a.ultimaSincronizacion = new Date(a.ultimaSincronizacion);
                    });
                    this.actividadesSubject.next(actividades);
                })
            )
            .subscribe({
                error: (error) => {
                    console.error('Error al cargar actividades:', error);
                    // Si falla, usar datos mock temporalmente
                    this.actividadesSubject.next([]);
                }
            });
    }

    crearActividad(actividad: Partial<ActividadCRM>): Observable<ActividadCRM> {
        return this.http.post<ActividadCRM>(`${this.apiUrl}/actividades`, actividad)
            .pipe(
                tap(() => this.cargarActividades())
            );
    }

    actualizarActividad(id: number, actividad: Partial<ActividadCRM>): Observable<ActividadCRM> {
        return this.http.put<ActividadCRM>(`${this.apiUrl}/actividades/${id}`, actividad)
            .pipe(
                tap(() => this.cargarActividades())
            );
    }

    completarActividad(id: number, resultado?: any): Observable<ActividadCRM> {
        return this.http.patch<ActividadCRM>(`${this.apiUrl}/actividades/${id}/completar`, {
            fechaRealizada: new Date(),
            estado: 'completada',
            resultadoVisita: resultado
        }).pipe(
            tap(() => this.cargarActividades())
        );
    }

    eliminarActividad(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/actividades/${id}`)
            .pipe(
                tap(() => this.cargarActividades())
            );
    }

    // ========== RECORDATORIOS ==========

    cargarRecordatorios(): void {
        this.http.get<RecordatorioAutomatico[]>(`${this.apiUrl}/recordatorios`)
            .pipe(
                tap(recordatorios => {
                    recordatorios.forEach(r => {
                        r.fechaGeneracion = new Date(r.fechaGeneracion);
                    });
                    this.recordatoriosSubject.next(recordatorios);
                })
            )
            .subscribe({
                error: (error) => {
                    console.error('Error al cargar recordatorios:', error);
                    this.recordatoriosSubject.next([]);
                }
            });
    }

    marcarRecordatorioLeido(id: number): Observable<RecordatorioAutomatico> {
        return this.http.patch<RecordatorioAutomatico>(`${this.apiUrl}/recordatorios/${id}/leer`, {})
            .pipe(
                tap(() => this.cargarRecordatorios())
            );
    }

    // ========== SINCRONIZACIÓN ==========

    sincronizarConGoogle(actividadId: number): Observable<any> {
        const token = localStorage.getItem('google_access_token');
        return this.http.post(`${this.apiUrl}/sincronizar/google/${actividadId}`, { accessToken: token });
    }

    sincronizarConOutlook(actividadId: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/sincronizar/outlook/${actividadId}`, {});
    }

    iniciarAutenticacionGoogle(): Observable<{ authUrl: string }> {
        return this.http.get<{ authUrl: string }>(`${this.apiUrl}/auth/google`);
    }

    iniciarAutenticacionOutlook(): Observable<{ authUrl: string }> {
        return this.http.get<{ authUrl: string }>(`${this.apiUrl}/auth/outlook`);
    }

    sincronizarTodas(proveedor: 'google' | 'outlook'): Observable<any> {
        return this.http.post(`${this.apiUrl}/sincronizar/${proveedor}/todas`, {})
            .pipe(
                tap(() => this.cargarActividades())
            );
    }

    // ========== FILTROS ==========

    getActividadesHoy(): ActividadCRM[] {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const manana = new Date(hoy);
        manana.setDate(manana.getDate() + 1);

        return this.actividadesSubject.value.filter(a => {
            const fecha = new Date(a.fechaProgramada);
            fecha.setHours(0, 0, 0, 0);
            return fecha.getTime() === hoy.getTime() && a.estado === 'pendiente';
        });
    }

    getActividadesPendientes(): ActividadCRM[] {
        const hoy = new Date();
        return this.actividadesSubject.value
            .filter(a => a.estado === 'pendiente' || a.estado === 'vencida')
            .sort((a, b) => new Date(a.fechaProgramada).getTime() - new Date(b.fechaProgramada).getTime())
            .slice(0, 5);
    }

    getRecordatoriosNoLeidos(): RecordatorioAutomatico[] {
        return this.recordatoriosSubject.value.filter(r => !r.leido);
    }
}
