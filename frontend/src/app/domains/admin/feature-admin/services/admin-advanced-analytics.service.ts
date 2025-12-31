import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AdminAdvancedAnalyticsService {
    private apiUrl = `${environment.apiUrl}/analytics-advanced`;

    constructor(private http: HttpClient) { }

    getExecutiveKPIs(): Observable<any> {
        return this.http.get(`${this.apiUrl}/executive-kpis`);
    }

    getParetoData(): Observable<any> {
        return this.http.get(`${this.apiUrl}/pareto`);
    }

    getGeographicAnalysis(): Observable<any> {
        return this.http.get(`${this.apiUrl}/geographic`);
    }

    getJobCosting(id: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/job-costing/${id}`);
    }

    getTelemetryData(): Observable<any> {
        return this.http.get(`${this.apiUrl}/telemetry`);
    }
}
