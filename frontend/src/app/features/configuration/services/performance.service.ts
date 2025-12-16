import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface SystemStats {
    cpuLoad: number[];
    memory: {
        total: number;
        free: number;
        used: number;
    };
    uptime: number;
    cache: {
        hits: number;
        misses: number;
        size: string;
        status: string;
    };
}

export interface DatabaseTable {
    tableName: string;
    engine: string;
    rows_count: number;
    data_size: number;
    index_size: number;
    fragmentation: string;
}

@Injectable({
    providedIn: 'root'
})
export class PerformanceService {
    private apiUrl = `${environment.apiUrl}/performance`;

    constructor(private http: HttpClient) { }

    getStats(): Observable<SystemStats> {
        return this.http.get<SystemStats>(`${this.apiUrl}/stats`);
    }

    purgeCache(type: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/cache/purge`, { type });
    }

    getIndices(): Observable<DatabaseTable[]> {
        return this.http.get<DatabaseTable[]>(`${this.apiUrl}/database/indices`);
    }

    optimizeDatabase(target: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/database/optimize`, { target });
    }
}
