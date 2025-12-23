import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum CategoriaDocumento {
    NORMATIVA = 'Normativa Chilena',
    TECNICA_EQUIPO = 'Técnica de Equipo',
    CERTIFICACION = 'Certificación Seguridad',
    PERSONAL = 'Competencias Personal',
    GUIA_SITIO = 'Guías y Formularios'
}

export interface DocumentoTecnico {
    id: number;
    titulo: string;
    descripcion?: string;
    categoria: CategoriaDocumento;
    modelo_equipo?: string;
    url_archivo: string;
    tipo_archivo: string;
    fecha_vigencia?: Date;
    es_publico: boolean;
    tags?: string[];
    created_at?: Date;
}

@Injectable({
    providedIn: 'root'
})
export class BibliotecaService {
    private apiUrl = `${environment.apiUrl}/biblioteca`;

    constructor(private http: HttpClient) { }

    findAll(categoria?: string, modelo?: string): Observable<DocumentoTecnico[]> {
        let url = this.apiUrl;
        const params = [];
        if (categoria) params.push(`categoria=${categoria}`);
        if (modelo) params.push(`modelo=${modelo}`);

        if (params.length > 0) {
            url += `?${params.join('&')}`;
        }
        return this.http.get<DocumentoTecnico[]>(url);
    }

    getPack(modelo: string): Observable<DocumentoTecnico[]> {
        return this.http.get<DocumentoTecnico[]>(`${this.apiUrl}/pack/${modelo}`);
    }

    create(doc: any): Observable<DocumentoTecnico> {
        return this.http.post<DocumentoTecnico>(this.apiUrl, doc);
    }
}
