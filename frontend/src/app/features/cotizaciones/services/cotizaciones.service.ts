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
    version: number;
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
    createdAt?: string;
    updatedAt?: string;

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
    requerimientos?: string;

    // Campos técnicos del equipo cotizado
    tipo_grua?: string;
    modelo_grua?: string;
    capacidad_grua?: number;
    altura_maxima?: number;
    alcance_maximo?: number;
    alimentacion?: string;
    tipo_combustible?: string;
    potencia_nominal?: number;
    espacio_montaje?: string;
    anio_fabricacion?: number;
    antiguedad_equipo?: number;
    implementos_adicionales?: string;
    certificados_tecnicos?: string;

    // Información logística y operativa
    // Transporte
    transporte_costo?: number;
    transporte_plazo?: string;
    transporte_detalle?: string;
    transporte_regreso_incluido?: boolean;
    transporte_recargo_finde?: number;

    // Montaje y desmontaje
    montaje_costo?: number;
    desmontaje_costo?: number;
    montaje_tiempo_estimado?: string;
    montaje_altura_base?: number;
    montaje_recargo_altura?: number;
    montaje_recargo_finde?: number;
    viaticos_cuadrilla?: number;
    viaticos_dias?: number;

    // Operador
    incluye_operador?: boolean;
    operador_tarifa_diaria?: number;
    operador_tarifa_mensual?: number;
    operador_hora_extra_lv?: number;
    operador_hora_extra_finde?: number;
    operador_observaciones?: string;

    // Combustible y energía
    combustible_incluido?: boolean;
    combustible_observaciones?: string;
    energia_incluida?: boolean;

    // Desglose de costos y tarifas
    // Tarifas
    tarifa_diaria?: number;
    tarifa_semanal?: number;
    tarifa_mensual?: number;
    descuento_semanal?: number;
    descuento_mensual?: number;

    // Horas extra y recargos
    hora_extra_lv?: number;
    hora_extra_sabado?: number;
    hora_extra_domingo_festivo?: number;
    tarifa_sabado_manana?: number;
    recargo_nocturno?: number;
    recargo_festivo?: number;

    // Seguros
    seguro_equipo_incluido?: boolean;
    seguro_operador_incluido?: boolean;
    seguro_responsabilidad_civil?: number;
    seguro_observaciones?: string;

    // Extras combustible/energía
    combustible_costo_estimado?: number;
    combustible_consumo_diario?: number;
    generador_electrico_costo?: number;

    // Imprevistos
    permite_reajuste_tarifa?: boolean;
    recargo_altura_extra?: number;
    metros_altura_extra?: number;
    clausula_reajuste?: string;
    otros_cargos?: string;

    // Datos Facturación y Legales
    // Proveedor
    proveedor_razon_social?: string;
    proveedor_rut?: string;
    proveedor_giro?: string;
    proveedor_direccion?: string;
    proveedor_telefono?: string;
    proveedor_email?: string;

    // Cliente Snapshot
    cliente_rut?: string;
    cliente_razon_social?: string;
    cliente_giro?: string;
    cliente_direccion?: string;
    cliente_contacto_nombre?: string;
    cliente_contacto_email?: string;
    cliente_contacto_fono?: string;

    // Comercial y Legal
    valores_incluyen_iva?: boolean;
    cuenta_bancaria_datos?: string;
    condiciones_pago_detalle?: string;
    orden_compra_cliente?: string;
    clausula_arbitraje?: string;
    clausula_fuerza_mayor?: string;
    vigencia_texto?: string;

    // Seguridad y Responsabilidades
    certificacion_maquina_vigente?: boolean;
    plan_montaje_incluido?: boolean;
    revision_estructural_terreno?: boolean;
    certificaciones_adicionales?: string;

    // Responsabilidades
    resp_mantencion_preventiva?: boolean;
    resp_repuestos_desgaste?: boolean;
    resp_operador_haberes?: boolean;

    resp_combustible_abastecimiento?: boolean;
    resp_permisos_obra?: boolean;
    resp_entrega_epp?: boolean;
    resp_examenes_induccion?: boolean;

    exigencias_prevencion_riesgos?: string;
    condiciones_entrega_segura?: string;

    // Formalización
    lugar_emision?: string;
    firma_cliente_nombre?: string;
    firma_cliente_cargo?: string;
    firma_cliente_fecha?: string;
    firma_cliente_rut?: string;
    firma_cliente_comentario?: string;
    firma_proveedor_nombre?: string;
    firma_proveedor_cargo?: string;
    firma_proveedor_imagen_url?: string;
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
     * Obtener versiones de una cotización
     */
    getVersions(id: number): Observable<Cotizacion[]> {
        return this.http.get<Cotizacion[]>(`${this.apiUrl}/${id}/versiones`);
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

    /**
     * Subir archivo adjunto
     */
    uploadArchivo(id: number, file: File): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);

        return this.http.post(`${this.apiUrl}/${id}/archivos`, formData);
    }
}
