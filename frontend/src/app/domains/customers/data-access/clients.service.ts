import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Client {
    id: number;
    rut: string;
    nombreFantasia: string;
    razonSocial: string;
    giro?: string;
    email?: string;
    telefono?: string;
    direccion?: string;
    comuna?: string;
    ciudad?: string;
    region?: string;
    contactoNombre?: string;
    contactoEmail?: string;
    contactoTelefono?: string;
    estado: 'activo' | 'inactivo' | 'bloqueado';
    creadoPor?: any;
    actualizadoPor?: any;
    createdAt: string;
    updatedAt: string;
}

export interface CreateClientRequest {
    rut: string;
    nombreFantasia: string;
    razonSocial: string;
    giro?: string;
    email?: string;
    telefono?: string;
    direccion?: string;
    comuna?: string;
    ciudad?: string;
    region?: string;
    contactoNombre?: string;
    contactoEmail?: string;
    contactoTelefono?: string;
    estado?: string;
}

export interface ClientResponse {
    data: Client[];
    total: number;
}

@Injectable({
    providedIn: 'root'
})
export class ClientsService {
    private apiUrl = `${environment.apiUrl}/clients`;

    constructor(private http: HttpClient) { }

    getClients(page: number = 1, limit: number = 10, search: string = ''): Observable<ClientResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString());

        if (search) {
            params = params.set('search', search);
        }

        return this.http.get<ClientResponse>(this.apiUrl, { params });
    }

    getClient(id: number): Observable<Client> {
        return this.http.get<Client>(`${this.apiUrl}/${id}`);
    }

    createClient(client: CreateClientRequest): Observable<Client> {
        return this.http.post<Client>(this.apiUrl, client);
    }

    updateClient(id: number, client: Partial<CreateClientRequest>): Observable<Client> {
        return this.http.put<Client>(`${this.apiUrl}/${id}`, client);
    }

    deleteClient(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    updateStatus(id: number, estado: string): Observable<Client> {
        return this.http.patch<Client>(`${this.apiUrl}/${id}/status`, { estado });
    }

    checkRut(rut: string): Observable<{ exists: boolean }> {
        return this.http.get<{ exists: boolean }>(`${this.apiUrl}/check-rut/${rut}`);
    }
}
