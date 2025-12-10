import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum EstadoConfiguracion {
    ACTIVO = 'activo',
    INACTIVO = 'inactivo',
}

export interface EquipoConfiguracion {
    id: number;
    equipoId: number;
    nombreConfiguracion: string;
    alturaTrabajo: number;
    alcanceMaximo: number;
    capacidadCarga: number;
    detalles?: string;
    estado: EstadoConfiguracion;
    creadoEn: string;
    actualizadoEn: string;
}

export interface CreateConfiguracionRequest {
    nombreConfiguracion: string;
    alturaTrabajo: number;
    alcanceMaximo: number;
    capacidadCarga: number;
    detalles?: string;
    estado?: EstadoConfiguracion;
}

export interface UpdateConfiguracionRequest extends Partial<CreateConfiguracionRequest> { }

@Injectable({
    providedIn: 'root'
})
export class EquipoConfiguracionesService {
    private readonly apiUrl = `${environment.apiUrl}/equipos`;

    constructor(private http: HttpClient) { }

    findAllByEquipo(equipoId: number): Observable<EquipoConfiguracion[]> {
        return this.http.get<EquipoConfiguracion[]>(`${this.apiUrl}/${equipoId}/configuraciones`);
    }

    findOne(equipoId: number, id: number): Observable<EquipoConfiguracion> {
        return this.http.get<EquipoConfiguracion>(`${this.apiUrl}/${equipoId}/configuraciones/${id}`);
    }

    create(equipoId: number, data: CreateConfiguracionRequest): Observable<EquipoConfiguracion> {
        return this.http.post<EquipoConfiguracion>(`${this.apiUrl}/${equipoId}/configuraciones`, data);
    }

    update(equipoId: number, id: number, data: UpdateConfiguracionRequest): Observable<EquipoConfiguracion> {
        return this.http.put<EquipoConfiguracion>(`${this.apiUrl}/${equipoId}/configuraciones/${id}`, data);
    }

    changeStatus(equipoId: number, id: number, estado: EstadoConfiguracion): Observable<EquipoConfiguracion> {
        return this.http.patch<EquipoConfiguracion>(`${this.apiUrl}/${equipoId}/configuraciones/${id}/status`, { estado });
    }

    delete(equipoId: number, id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${equipoId}/configuraciones/${id}`);
    }
}
