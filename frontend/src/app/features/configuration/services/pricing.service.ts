import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum CostType {
    FIXED = 'FIXED',
    VARIABLE = 'VARIABLE'
}

export enum CostMethodology {
    DIRECT = 'DIRECT',
    STANDARD = 'STANDARD',
    ACTIVITY_BASED = 'ABC'
}

export interface CostDefinition {
    id: number;
    name: string;
    type: CostType;
    value: number;
    unit: string;
    methodology: CostMethodology;
    description?: string;
}

export interface TariffRule {
    id: number;
    name: string;
    type: string;
    min_value: number;
    max_value: number;
    factor: number;
    active: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class PricingService {
    private apiUrl = `${environment.apiUrl}/pricing`;

    constructor(private http: HttpClient) { }

    getCosts(): Observable<CostDefinition[]> {
        return this.http.get<CostDefinition[]>(`${this.apiUrl}/costs`);
    }

    saveCost(cost: Partial<CostDefinition>): Observable<CostDefinition> {
        if (cost.id) {
            return this.http.put<CostDefinition>(`${this.apiUrl}/costs/${cost.id}`, cost);
        }
        return this.http.post<CostDefinition>(`${this.apiUrl}/costs`, cost);
    }

    getTariffs(): Observable<TariffRule[]> {
        return this.http.get<TariffRule[]>(`${this.apiUrl}/tariffs`);
    }

    simulate(params: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/simulate`, params);
    }
}
