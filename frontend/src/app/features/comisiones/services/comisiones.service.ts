import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ComisionSummary {
    acumuladas: number;
    pendientes: number;
    meta: number;
    progreso_meta: number;
    mes: number;
    anio: number;
}

@Injectable({
    providedIn: 'root'
})
export class ComisionesService {
    private apiUrl = `${environment.apiUrl}/comisiones`;

    constructor(private http: HttpClient) { }

    getSummary(): Observable<ComisionSummary> {
        return this.http.get<ComisionSummary>(`${this.apiUrl}/summary`);
    }

    findAll(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    calculateProjection(monto: number, tipo: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/calculate`, { monto, tipo });
    }
}
