import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface KpiTarget {
    id: number;
    name: string;
    category: string;
    targetValue: number;
    unit: string;
    warningThreshold: number;
}

@Injectable({
    providedIn: 'root'
})
export class AnalyticsService {
    private apiUrl = `${environment.apiUrl}/analytics`;

    constructor(private http: HttpClient) { }

    getKpis(): Observable<KpiTarget[]> { return this.http.get<KpiTarget[]>(`${this.apiUrl}/kpis`); }
    updateKpi(id: number, data: Partial<KpiTarget>): Observable<any> { return this.http.put(`${this.apiUrl}/kpis/${id}`, data); }

    getSalesDashboard(): Observable<any> { return this.http.get(`${this.apiUrl}/dashboard/sales`); }
    getOperationsDashboard(): Observable<any> { return this.http.get(`${this.apiUrl}/dashboard/operations`); }
}
