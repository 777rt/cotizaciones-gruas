import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum ContactRole {
    ADMINISTRADOR_OBRA = 'Administrador de Obra',
    JEFE_TERRENO = 'Jefe de Terreno',
    PREVENCIONISTA = 'Prevencionista de Riesgos',
    RIGGER = 'Rigger / Señalero',
    ADQUISICIONES = 'Encargado de Adquisiciones',
    OTRO = 'Otro'
}

export interface Contact {
    id: number;
    nombre: string;
    apellido: string;
    cargo: ContactRole;
    telefono?: string;
    email?: string;
    cliente?: any;
    cliente_id: number;
    cuentas?: any[];
    fecha_nacimiento?: string;
    notas_generales?: string;
    created_at?: Date;
    updated_at?: Date;
}

export interface Interaction {
    id: number;
    tipo: string;
    detalle: string;
    fecha: Date;
    usuario?: any;
}

@Injectable({
    providedIn: 'root'
})
export class ContactsService {
    private apiUrl = `${environment.apiUrl}/contacts`;

    constructor(private http: HttpClient) { }

    findAll(clienteId?: number, cuentaId?: number): Observable<Contact[]> {
        let url = this.apiUrl;
        const params = [];
        if (clienteId) params.push(`cliente_id=${clienteId}`);
        if (cuentaId) params.push(`cuenta_id=${cuentaId}`);

        if (params.length > 0) {
            url += `?${params.join('&')}`;
        }

        return this.http.get<Contact[]>(url);
    }

    findOne(id: number): Observable<Contact> {
        return this.http.get<Contact>(`${this.apiUrl}/${id}`);
    }

    create(contact: any): Observable<Contact> {
        return this.http.post<Contact>(this.apiUrl, contact);
    }

    update(id: number, contact: any): Observable<Contact> {
        return this.http.patch<Contact>(`${this.apiUrl}/${id}`, contact);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    addInteraction(dto: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/interaction`, dto);
    }
}
