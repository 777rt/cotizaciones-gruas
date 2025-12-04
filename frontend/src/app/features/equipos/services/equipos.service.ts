import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum TipoEquipo {
  GRUA_TORRE = 'grua_torre',
  GRUA_MOVIL = 'grua_movil',
  GRUA_PUENTE = 'grua_puente',
  MONTACARGAS = 'montacargas',
  OTRO = 'otro',
}

export enum EstadoEquipo {
  ACTIVO = 'activo',
  INACTIVO = 'inactivo',
}

export interface Equipo {
  id: number;
  nombre: string;
  tipo: TipoEquipo;
  alturaMax: number;
  capacidadMax: number;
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
  alturaMax: number;
  capacidadMax: number;
  descripcion?: string;
  foto?: string;
  estado?: EstadoEquipo;
}

export interface UpdateEquipoRequest extends Partial<CreateEquipoRequest> {}

export interface EquiposResponse {
  data: Equipo[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class EquiposService {
  private readonly apiUrl = `${environment.apiUrl}/equipos`;

  constructor(private http: HttpClient) {}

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
}
