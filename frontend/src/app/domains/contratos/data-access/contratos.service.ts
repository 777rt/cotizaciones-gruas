import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Contrato {
    id: number;
    codigo: string;
    cotizacion_origen_id: number;
    datos_cliente: any;
    datos_proveedor: any;
    fecha_inicio: string;
    fecha_termino: string | null;
    duracion_minima_dias: number;
    monto_mensual_neto: number;
    moneda: string;
    estado: 'borrador' | 'pendiente_firma' | 'vigente' | 'finalizado' | 'cancelado';
    observaciones?: string;
    created_at: string;

    // Relaciones
    cotizacionOrigen?: any;
}

@Injectable({
    providedIn: 'root'
})
export class ContratosService {
    private apiUrl = `${environment.apiUrl}/contratos`;

    constructor(private http: HttpClient) { }

    /**
     * Obtener todos los contratos
     */
    getAll(filtros?: any): Observable<Contrato[]> {
        return this.http.get<Contrato[]>(this.apiUrl, { params: filtros });
    }

    /**
     * Obtener contratos activos (vigentes)
     */
    getActivos(): Observable<Contrato[]> {
        return this.http.get<Contrato[]>(`${this.apiUrl}/activos`);
    }

    /**
     * Obtener contrato por ID
     */
    getById(id: number): Observable<Contrato> {
        return this.http.get<Contrato>(`${this.apiUrl}/${id}`);
    }

    /**
     * Crear contrato desde cotización
     */
    crearDesdeCotizacion(cotizacionId: number): Observable<Contrato> {
        return this.http.post<Contrato>(`${this.apiUrl}/desde-cotizacion/${cotizacionId}`, {});
    }
}
