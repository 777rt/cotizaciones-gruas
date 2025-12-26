import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '@env/environment';

export interface ComisionSummary {
    total_mes: number;
    total_trimestre: number;
    total_anio: number;
    promedio_mensual: number;
    acumuladas: number;
    pendientes: number;
    progreso_meta: number;
    meta: number;
}

export interface Comision {
    id: number;
    monto: number;
    tipo: string;
    fecha: Date;
    vendedor: string;
}

@Injectable({
    providedIn: 'root'
})
export class ComisionesService {
    private apiUrl = `${environment.apiUrl}/comisiones`;

    constructor(private http: HttpClient) { }

    getSummary(): Observable<ComisionSummary> {
        // TODO: Implement actual API call
        return of({
            total_mes: 0,
            total_trimestre: 0,
            total_anio: 0,
            promedio_mensual: 0,
            acumuladas: 0,
            pendientes: 0,
            progreso_meta: 0,
            meta: 0
        });
    }

    findAll(): Observable<Comision[]> {
        // TODO: Implement actual API call
        return of([]);
    }

    calculateProjection(monto: number, tipo: string): Observable<{ comision_estimada: number }> {
        // TODO: Implement actual API call
        return of({ comision_estimada: 0 });
    }
}
