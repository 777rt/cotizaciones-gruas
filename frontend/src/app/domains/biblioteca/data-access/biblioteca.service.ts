import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '@env/environment';

export enum CategoriaDocumento {
    MANUAL = 'Manual',
    PLANO = 'Plano',
    CERTIFICADO = 'Certificado',
    FICHA_TECNICA = 'Ficha Técnica'
}

export interface DocumentoTecnico {
    id: number;
    titulo: string;
    descripcion?: string;
    categoria: string;
    tipo_archivo: string;
    url: string;
    url_archivo: string; // Alias for url
    modelo_equipo?: string;
    fecha_vigencia?: Date;
    createdAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class BibliotecaService {
    private apiUrl = `${environment.apiUrl}/biblioteca`;

    constructor(private http: HttpClient) { }

    findAll(categoria?: string, modelo?: string): Observable<DocumentoTecnico[]> {
        // TODO: Implement actual API call
        return of([]);
    }

    findById(id: number): Observable<DocumentoTecnico> {
        return this.http.get<DocumentoTecnico>(`${this.apiUrl}/${id}`);
    }

    create(doc: Partial<DocumentoTecnico>): Observable<DocumentoTecnico> {
        return this.http.post<DocumentoTecnico>(this.apiUrl, doc);
    }

    update(id: number, doc: Partial<DocumentoTecnico>): Observable<DocumentoTecnico> {
        return this.http.put<DocumentoTecnico>(`${this.apiUrl}/${id}`, doc);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
