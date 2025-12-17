import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum TipoEquipo {
  GRUA_TORRE = 'GRUA_TORRE',
  GRUA_MOVIL = 'GRUA_MOVIL',
  PLUMA = 'PLUMA',
  EQUIPO_APOYO = 'EQUIPO_APOYO',
  OTRO = 'OTRO',
}

export enum EstadoEquipo {
  OPERATIVA = 'OPERATIVA',
  MANTENCION = 'MANTENCION',
  FUERA_SERVICIO = 'FUERA_SERVICIO',
  BAJA = 'BAJA',
}

export enum TipoMantenimiento {
  PREVENTIVO = 'PREVENTIVO',
  CORRECTIVO = 'CORRECTIVO',
  PREDICTIVO = 'PREDICTIVO',
  INSPECCION = 'INSPECCION'
}

export enum EstadoMantenimiento {
  PENDIENTE = 'PENDIENTE',
  EN_CURSO = 'EN_CURSO',
  COMPLETADO = 'COMPLETADO',
  VENCIDO = 'VENCIDO'
}

export enum TipoUbicacion {
  PATIO = 'PATIO',
  OBRA = 'OBRA'
}

export enum TipoEvento {
  TRASLADO = 'TRASLADO',
  INICIO_OBRA = 'INICIO_OBRA',
  FIN_OBRA = 'FIN_OBRA',
  RESERVA = 'RESERVA'
}

export enum EstadoMovimiento {
  PENDIENTE = 'PENDIENTE',
  EN_CURSO = 'EN_CURSO',
  COMPLETADO = 'COMPLETADO'
}

export enum EstadoReserva {
  ACTIVA = 'ACTIVA',
  PROGRAMADA = 'PROGRAMADA',
  CANCELADA = 'CANCELADA'
}

export enum NivelTrabajo {
  A1 = 'A1', A2 = 'A2', A3 = 'A3', A4 = 'A4',
  A5 = 'A5', A6 = 'A6', A7 = 'A7', A8 = 'A8',
}

export interface Equipo {
  id: number;
  nombre: string;
  tipo: TipoEquipo;
  marca?: string;
  modelo?: string;
  alturaMax: number;
  capacidadMax: number;

  // Datos Técnicos
  pesoElevacionNominal?: number;
  pesoEfectivoElevacion?: number;
  amplitudMax?: number;
  momentoNominal?: number;
  nivelTrabajo?: NivelTrabajo;
  alimentacion?: string;
  tipoCombustible?: string;
  potenciaNominal?: number;
  espacioMontaje?: string;
  anioFabricacion?: number;

  // Datos Financieros
  valorAdquisicion?: number;
  vidaUtilAnios?: number;
  costoSeguroAnual?: number;
  costoMantenimientoMensual?: number;
  costoOperadorMensual?: number;

  descripcion?: string;
  foto?: string;
  estado: EstadoEquipo;
  creadoPor?: any;
  actualizadoPor?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEquipoRequest {
  nombre: string;
  tipo: TipoEquipo;
  marca?: string;
  modelo?: string;
  alturaMax: number;
  capacidadMax: number;

  // Datos Técnicos
  pesoElevacionNominal?: number;
  pesoEfectivoElevacion?: number;
  amplitudMax?: number;
  momentoNominal?: number;
  nivelTrabajo?: string; // string or enum
  alimentacion?: string;
  tipoCombustible?: string;
  potenciaNominal?: number;
  espacioMontaje?: string;
  anioFabricacion?: number;

  // Datos Financieros
  valorAdquisicion?: number;
  vidaUtilAnios?: number;
  costoSeguroAnual?: number;
  costoMantenimientoMensual?: number;
  costoOperadorMensual?: number;

  descripcion?: string;
  foto?: string;
  estado?: EstadoEquipo;
}

export interface UpdateEquipoRequest extends Partial<CreateEquipoRequest> { }

export interface EquiposResponse {
  data: Equipo[];
  total: number;
}

// --- Interfaces para Ubicaciones ---

export interface EquipoUbicacion {
  id: number;
  equipoId: number;
  tipoUbicacion: TipoUbicacion;
  obraId?: number;
  lat: number;
  lng: number;
  direccion?: string;
  nombreObra?: string;
  fechaInicio: string;
  fechaFin?: string;
  equipo?: Equipo;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUbicacionRequest {
  tipoUbicacion: TipoUbicacion;
  obraId?: number;
  lat: number;
  lng: number;
  fechaInicio: string;
  direccion?: string;
  nombreObra?: string;
}

// --- Interfaces para Eventos ---

export interface EquipoEvento {
  id: number;
  equipoId: number;
  tipoEvento: TipoEvento;
  fecha: string;
  datos?: Record<string, any>;
  equipo?: Equipo;
  createdAt: string;
  updatedAt: string;
}

// --- Interfaces para Movimientos ---

export interface MovimientoEquipo {
  id: number;
  equipoId: number;
  obraOrigenId?: number;
  obraDestinoId: number;
  fechaSalida: string;
  fechaLlegadaEstimada: string;
  estado: EstadoMovimiento;
  equipo?: Equipo;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMovimientoRequest {
  obraOrigenId?: number;
  obraDestinoId: number;
  fechaSalida: string;
  fechaLlegadaEstimada: string;
}

export interface UpdateMovimientoEstadoRequest {
  nuevoEstado: EstadoMovimiento;
}

export interface CreateMovimientoResponse {
  movimiento: MovimientoEquipo;
  reserva: EquipoReserva;
  eventos: EquipoEvento[];
}

// --- Interfaces para Reservas ---

export interface EquipoReserva {
  id: number;
  equipoId: number;
  obraId: number;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoReserva;
  equipo?: Equipo;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReservaRequest {
  obraId: number;
  fechaInicio: string;
  fechaFin: string;
}

@Injectable({
  providedIn: 'root'
})
export class EquiposService {
  private readonly apiUrl = `${environment.apiUrl}/equipos`;

  constructor(private http: HttpClient) { }

  findAll(page: number = 1, limit: number = 10, search?: string, tipo?: string, estado?: string): Observable<EquiposResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (search) params = params.set('search', search);
    if (tipo) params = params.set('tipo', tipo);
    if (estado) params = params.set('estado', estado);

    return this.http.get<EquiposResponse>(this.apiUrl, { params });
  }

  findOne(id: number): Observable<Equipo> {
    return this.http.get<Equipo>(`${this.apiUrl}/${id}`);
  }

  create(data: CreateEquipoRequest): Observable<Equipo> {
    return this.http.post<Equipo>(this.apiUrl, data);
  }

  update(id: number, data: UpdateEquipoRequest): Observable<Equipo> {
    return this.http.put<Equipo>(`${this.apiUrl}/${id}`, data);
  }

  changeStatus(id: number, estado: EstadoEquipo): Observable<Equipo> {
    return this.http.patch<Equipo>(`${this.apiUrl}/${id}/status`, { estado });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // --- Configuraciones Técnicas ---

  createConfiguracion(equipoId: number, data: CreateConfiguracionRequest): Observable<EquipoConfiguracion> {
    return this.http.post<EquipoConfiguracion>(`${this.apiUrl}/${equipoId}/configuracion`, data);
  }

  getConfiguracion(equipoId: number): Observable<EquipoConfiguracion> {
    return this.http.get<EquipoConfiguracion>(`${this.apiUrl}/${equipoId}/configuracion`);
  }

  updateConfiguracion(equipoId: number, data: UpdateConfiguracionRequest): Observable<EquipoConfiguracion> {
    return this.http.patch<EquipoConfiguracion>(`${this.apiUrl}/${equipoId}/configuracion`, data);
  }

  deleteConfiguracion(equipoId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${equipoId}/configuracion`);
  }

  // --- Mantenimientos y Certificaciones ---

  createMantenimiento(equipoId: number, data: CreateMantenimientoRequest): Observable<EquipoMantenimiento> {
    return this.http.post<EquipoMantenimiento>(`${this.apiUrl}/${equipoId}/mantenimientos`, data);
  }

  getMantenimientos(equipoId: number): Observable<EquipoMantenimiento[]> {
    return this.http.get<EquipoMantenimiento[]>(`${this.apiUrl}/${equipoId}/mantenimientos`);
  }

  updateMantenimiento(id: number, data: UpdateMantenimientoRequest): Observable<EquipoMantenimiento> {
    return this.http.patch<EquipoMantenimiento>(`${this.apiUrl}/mantenimientos/${id}`, data);
  }

  deleteMantenimiento(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/mantenimientos/${id}`);
  }

  // --- Ubicaciones ---

  getUbicacionActiva(equipoId: number): Observable<EquipoUbicacion | null> {
    return this.http.get<EquipoUbicacion | null>(`${this.apiUrl}/${equipoId}/ubicacion`);
  }

  getUbicaciones(equipoId: number): Observable<EquipoUbicacion[]> {
    return this.http.get<EquipoUbicacion[]>(`${this.apiUrl}/${equipoId}/ubicaciones`);
  }

  getAllUbicacionesActivas(): Observable<EquipoUbicacion[]> {
    return this.http.get<EquipoUbicacion[]>(`${this.apiUrl}/ubicaciones/activas`);
  }

  createUbicacion(equipoId: number, data: CreateUbicacionRequest): Observable<EquipoUbicacion> {
    return this.http.post<EquipoUbicacion>(`${this.apiUrl}/${equipoId}/ubicacion`, data);
  }

  cerrarUbicacion(equipoId: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${equipoId}/ubicacion/cerrar`, {});
  }

  // --- Eventos ---

  getEventos(equipoId: number, fechaDesde?: string, fechaHasta?: string): Observable<EquipoEvento[]> {
    let params = new HttpParams();
    if (fechaDesde) params = params.set('fechaDesde', fechaDesde);
    if (fechaHasta) params = params.set('fechaHasta', fechaHasta);

    return this.http.get<EquipoEvento[]>(`${this.apiUrl}/${equipoId}/eventos`, { params });
  }

  getEventosProximos(limite: number = 50): Observable<EquipoEvento[]> {
    const params = new HttpParams().set('limite', limite.toString());
    return this.http.get<EquipoEvento[]>(`${this.apiUrl}/eventos/proximos`, { params });
  }

  // --- Movimientos ---

  getMovimientos(equipoId: number): Observable<MovimientoEquipo[]> {
    return this.http.get<MovimientoEquipo[]>(`${this.apiUrl}/${equipoId}/movimientos`);
  }

  createMovimiento(equipoId: number, data: CreateMovimientoRequest): Observable<CreateMovimientoResponse> {
    return this.http.post<CreateMovimientoResponse>(`${this.apiUrl}/${equipoId}/movimientos`, data);
  }

  updateMovimientoEstado(movimientoId: number, data: UpdateMovimientoEstadoRequest): Observable<MovimientoEquipo> {
    return this.http.patch<MovimientoEquipo>(`${this.apiUrl}/movimientos/${movimientoId}/estado`, data);
  }

  // --- Reservas ---

  getReservas(equipoId: number): Observable<EquipoReserva[]> {
    return this.http.get<EquipoReserva[]>(`${this.apiUrl}/${equipoId}/reservas`);
  }

  createReserva(equipoId: number, data: CreateReservaRequest): Observable<EquipoReserva> {
    return this.http.post<EquipoReserva>(`${this.apiUrl}/${equipoId}/reservas`, data);
  }
}

export interface EquipoConfiguracion {
  id: number;
  equipoId: number;
  tipoPluma: string;
  alturaTotal: number;
  base: string;
  contrapeso: number;
  seccionesTorre: any[];

  // Pluma
  largoPluma?: number;
  anguloMin?: number;
  anguloMax?: number;
  pesoPluma?: number;
  capacidadPunta?: number;
  seccionesPluma?: any[];

  // Contrapluma
  contraplumaLargo?: number;
  contraplumaPeso?: number;
  capacidadMaxContrapesos?: number;

  resumen: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConfiguracionRequest {
  tipoPluma: string;
  alturaTotal: number;
  base: string;
  contrapeso: number;
  seccionesTorre?: any[];
}

export interface UpdateConfiguracionRequest extends Partial<CreateConfiguracionRequest> { }

export interface EquipoMantenimiento {
  id: number;
  equipoId: number;
  titulo: string;
  descripcion?: string;
  tipo: TipoMantenimiento;
  estado: EstadoMantenimiento;
  observaciones?: string;
  fechaProgramada?: string;
  fechaRealizada?: string;
  adjunto?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMantenimientoRequest {
  titulo: string;
  descripcion?: string;
  tipo: TipoMantenimiento;
  observaciones?: string;
  fechaProgramada?: string;
  fechaRealizada?: string;
  estado?: EstadoMantenimiento;
}

export interface UpdateMantenimientoRequest extends Partial<CreateMantenimientoRequest> { }

