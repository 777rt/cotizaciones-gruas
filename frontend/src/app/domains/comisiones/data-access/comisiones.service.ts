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
        // Mock Data for Demo
        return of({
            total_mes: 4500000,
            total_trimestre: 12500000,
            total_anio: 45000000,
            promedio_mensual: 3750000,
            acumuladas: 2500000,
            pendientes: 1200000,
            progreso_meta: 65,
            meta: 3846153 // ~2.5M is 65% of this
        });
    }

    findAll(): Observable<any[]> {
        // Mock Data for Table
        const mockComisiones = [
            {
                fecha_generacion: new Date(),
                cotizacion: { codigo: 'COT-2024-001' },
                cuenta: { nombreProyecto: 'Torre Costanera' },
                tipo_operacion: 'Arriendo Mensual',
                monto_base: 5000000,
                porcentaje_comision: 2,
                monto_comision: 100000,
                estado_pago: 'aprobada'
            },
            {
                fecha_generacion: new Date(Date.now() - 86400000 * 2),
                cotizacion: { codigo: 'COT-2024-005' },
                cuenta: { nombreProyecto: 'Puente Alto Obras' },
                tipo_operacion: 'Montaje',
                monto_base: 1500000,
                porcentaje_comision: 3,
                monto_comision: 45000,
                estado_pago: 'pendiente'
            },
            {
                fecha_generacion: new Date(Date.now() - 86400000 * 5),
                cotizacion: { codigo: 'COT-2024-012' },
                cuenta: { nombreProyecto: 'Hospital Central' },
                tipo_operacion: 'Servicio Técnico',
                monto_base: 800000,
                porcentaje_comision: 5,
                monto_comision: 40000,
                estado_pago: 'pagada'
            }
        ];
        return of(mockComisiones);
    }

    calculateProjection(monto: number, tipo: string): Observable<{ comision_estimada: number }> {
        let rate = 0;
        switch (tipo) {
            case 'Arriendo Mensual':
                rate = 0.02;
                break;
            case 'Montaje/Desmontaje':
                rate = 0.03;
                break;
            case 'Servicio Técnico':
                rate = 0.05;
                break;
            default:
                rate = 0.02;
        }

        const comision = Math.round(monto * rate);
        return of({ comision_estimada: comision });
    }
}
