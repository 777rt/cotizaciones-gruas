import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Cotizacion {
    id: number;
    codigo: string;
    numero: number;
    cliente_id: number;
    obra_id?: number;
    fecha_emision: string;
    fecha_vigencia: string;
    estado: 'draft' | 'enviada' | 'revision_interna' | 'aprobacion_gerencial' | 'cliente_revisando' | 'aceptada' | 'cerrada' | 'perdida' | 'borrador';
    subtotal: number;
    total: number;
    iva: number;
    requiere_factura: boolean;
    cliente?: any;
    creador?: any;
    items?: CotizacionItem[];
    comentarios?: any[];
    historial?: any[];

    // Additional fields
    direccion_obra?: string;
    contacto_nombre?: string;
    contacto_fono?: string;
    contacto_email?: string;
    tiempo_estimado_arriendo?: string;
    validez_dias?: number;
    forma_pago?: string;
    plazo_entrega?: string;
    garantia?: string;
    condiciones_adicionales?: string;
    observaciones?: string;
    etiqueta_interna?: string;
    notas?: string;

    // Legal & Contract
    moneda?: string;
    revision_precios?: boolean;
    clausula_responsabilidad?: string;
    fecha_vencimiento_inspeccion_oca?: string;
    clausula_penalizaciones?: string;
    clausula_sustitucion?: string;
}

export interface CotizacionItem {
    id: number;
    cotizacion_id: number;
    equipo_id?: number;
    tipo: 'equipo' | 'servicio' | 'producto' | 'mano_obra' | 'otro';
    descripcion: string;
    cantidad: number;
    unidad: string;
    precio_unitario: number;
    descuento: number;
    subtotal: number;
}

export interface CreateCotizacionDto {
    cliente_id: number;
    obra_id?: number;
    fecha_emision: string;
    fecha_vigencia: string;
    iva?: number;
    requiere_factura?: boolean;
    validez_dias?: number;
    forma_pago?: string;
    plazo_entrega?: string;
    garantia?: string;
    notas?: string;
    etiqueta_interna?: string;
    estado?: 'draft' | 'enviada' | 'revision_interna' | 'aprobacion_gerencial' | 'cliente_revisando' | 'aceptada' | 'cerrada' | 'perdida';
}

export interface CreateItemDto {
    tipo: 'equipo' | 'servicio' | 'producto' | 'mano_obra' | 'otro';
    descripcion: string;
    cantidad: number;
    unidad: string;
    precio_unitario: number;
    descuento?: number;
    equipo_id?: number;
    especificaciones?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CotizacionesService {
    private apiUrl = `${environment.apiUrl}/cotizaciones`;

    constructor(private http: HttpClient) { }

    // ==================== COTIZACIONES ====================

    /**
     * Obtener todas las cotizaciones
     */
    getAll(filtros?: any): Observable<Cotizacion[]> {
        let params = new HttpParams();

        if (filtros) {
            Object.keys(filtros).forEach(key => {
                if (filtros[key] !== null && filtros[key] !== undefined && filtros[key] !== '') {
                    params = params.set(key, filtros[key]);
                }
            });
        }

        return this.http.get<Cotizacion[]>(this.apiUrl, { params });
    }

    /**
     * Get Dashboard Stats
     */
    getDashboardStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/stats/dashboard`);
    }

    /**
     * Obtener una cotización por ID
     */
    getById(id: number, includeAll = false): Observable<Cotizacion> {
        const params = includeAll ? new HttpParams().set('includeAll', 'true') : undefined;
        return this.http.get<Cotizacion>(`${this.apiUrl}/${id}`, { params });
    }

    /**
     * Crear cotización
     */
    create(dto: CreateCotizacionDto): Observable<Cotizacion> {
        return this.http.post<Cotizacion>(this.apiUrl, dto);
    }

    /**
     * Actualizar cotización
     */
    update(id: number, dto: Partial<CreateCotizacionDto>): Observable<Cotizacion> {
        return this.http.put<Cotizacion>(`${this.apiUrl}/${id}`, dto);
    }

    /**
     * Delete cotización
     */
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    /**
     * Actualizar estado de la cotización
     */
    updateStatus(id: number, estado: string): Observable<Cotizacion> {
        return this.http.patch<Cotizacion>(`${this.apiUrl}/${id}/estado`, { estado });
    }

    /**
     * Crear Nueva Versión
     */
    createVersion(id: number): Observable<Cotizacion> {
        return this.http.post<Cotizacion>(`${this.apiUrl}/${id}/version`, {});
    }

    // ==================== ÍTEMS ====================

    /**
     * Agregar ítem a cotización
     */
    addItem(cotizacionId: number, dto: CreateItemDto): Observable<CotizacionItem> {
        return this.http.post<CotizacionItem>(`${this.apiUrl}/${cotizacionId}/items`, dto);
    }

    /**
     * Actualizar ítem
     */
    updateItem(itemId: number, dto: Partial<CreateItemDto>): Observable<CotizacionItem> {
        return this.http.put<CotizacionItem>(`${this.apiUrl}/items/${itemId}`, dto);
    }

    /**
     * Eliminar ítem
     */
    deleteItem(itemId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/items/${itemId}`);
    }

    /**
     * Reordenar ítems
     */
    reordenarItems(cotizacionId: number, itemsOrden: { id: number; orden: number }[]): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${cotizacionId}/items/reordenar`, itemsOrden);
    }

    // ==================== ESTADOS ====================

    /**
     * Enviar a aprobación
     */
    enviarAAprobacion(id: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/enviar-aprobacion`, {});
    }

    /**
     * Aprobar cotización
     */
    aprobar(id: number, comentario?: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/aprobar`, { comentario });
    }

    /**
     * Rechazar cotización
     */
    rechazar(id: number, motivo: string, comentario: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/rechazar`, { motivo, comentario });
    }

    /**
     * Devolver para revisión
     */
    devolverRevision(id: number, motivo: string, comentario?: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/devolver-revision`, { motivo, comentario });
    }

    // ==================== COMENTARIOS ====================

    /**
     * Agregar comentario
     */
    addComentario(id: number, comentario: string, tipo?: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/comentarios`, { comentario, tipo });
    }

    // ==================== DOCUMENTOS ====================

    /**
     * Generar PDF
     */
    generarPdf(id: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/generar-pdf`, {});
    }

    /**
     * Generar Excel
     */
    generarExcel(id: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/generar-excel`, {});
    }

    /**
     * Compartir cotización
     */
    compartir(id: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/compartir`, {});
    }
}
