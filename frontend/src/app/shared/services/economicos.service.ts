import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface IndicadorSerie {
    fecha: string;
    valor: number;
}

export interface IndicadorResponse {
    version: string;
    autor: string;
    codigo: string;
    nombre: string;
    unidad_medida: string;
    serie: IndicadorSerie[];
}

export interface IndicadoresData {
    uf: IndicadorSerie[];
    dolar: IndicadorSerie[];
    euro: IndicadorSerie[];
}

@Injectable({
    providedIn: 'root'
})
export class EconomicosService {
    // Assuming backend runs on port 3000 and prefix is 'api/v1' (adjust if necessary)
    private apiUrl = 'http://localhost:3000/api/v1/indicadores';

    constructor(private http: HttpClient) { }

    getIndicadores(): Observable<IndicadoresData> {
        return this.http.get<IndicadoresData>(this.apiUrl).pipe(
            catchError(error => {
                console.error('Error fetching indicators from backend:', error);
                return of({ uf: [], dolar: [], euro: [] });
            })
        );
    }
}
