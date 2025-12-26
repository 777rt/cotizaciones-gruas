import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Cuenta {
    id: number;
    cliente_id: number;
    cliente?: any; // To avoid circular dependency or complex type imports for now
    nombreProyecto: string;
    direccionObra: string;
    estadoComercial: 'en_cotizacion' | 'activo' | 'finalizado' | 'en_mora';
    ejecutivo_id?: number;
    ejecutivo?: any;
    latitud?: number;
    longitud?: number;
    contactoAdminNombre?: string;
    contactoAdminTelefono?: string;
    contactoJefeNombre?: string;
    contactoJefeTelefono?: string;
    resistenciaTerreno?: number;
    potenciaElectrica?: number;
    obstaculos?: string;
    velocidadViento?: string;
    alturaGancho?: number;
    longitudPluma?: number;
    cargaPunta?: number;
    cargaMaxima?: number;
    certMecanicaSuelos?: string;
    planoEmplazamiento?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

@Injectable({
    providedIn: 'root'
})
export class CuentasService {
    private apiUrl = `${environment.apiUrl}/cuentas`;

    constructor(private http: HttpClient) { }

    findAll(clienteId?: number): Observable<Cuenta[]> {
        let url = this.apiUrl;
        if (clienteId) {
            url += `?cliente_id=${clienteId}`;
        }
        return this.http.get<Cuenta[]>(url);
    }

    findOne(id: number): Observable<Cuenta> {
        return this.http.get<Cuenta>(`${this.apiUrl}/${id}`);
    }

    create(cuenta: Partial<Cuenta>): Observable<Cuenta> {
        return this.http.post<Cuenta>(this.apiUrl, cuenta);
    }

    update(id: number, cuenta: Partial<Cuenta>): Observable<Cuenta> {
        return this.http.patch<Cuenta>(`${this.apiUrl}/${id}`, cuenta);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
