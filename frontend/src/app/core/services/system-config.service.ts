import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export enum ConfigScope {
    DEFAULT = 'default',
    WEBSITE = 'website',
    STORE = 'store',
}

export interface SystemConfig {
    id: string;
    key: string;
    value: string;
    scope: ConfigScope;
    scopeId: number;
    category: string;
    description?: string;
}

export interface CreateSystemConfigDto {
    key: string;
    value: string;
    scope?: ConfigScope;
    scopeId?: number;
    category?: string;
    description?: string;
}

export interface ConfigValueResolved {
    value: string;
    scope: ConfigScope;
    scopeId: number;
    inherited: boolean;
    sourceScope?: string;
}

export interface UpdateSystemConfigDto extends Partial<CreateSystemConfigDto> { }

@Injectable({
    providedIn: 'root'
})
export class SystemConfigService {
    private apiUrl = `${environment.apiUrl}/system-config`;

    constructor(private http: HttpClient) { }

    findAll(scope?: ConfigScope, scopeId?: number): Observable<SystemConfig[]> {
        let params = new HttpParams();
        if (scope) params = params.set('scope', scope);
        if (scopeId !== undefined) params = params.set('scopeId', scopeId.toString());
        return this.http.get<SystemConfig[]>(this.apiUrl, { params });
    }

    findOne(id: string): Observable<SystemConfig> {
        return this.http.get<SystemConfig>(`${this.apiUrl}/${id}`);
    }

    create(dto: CreateSystemConfigDto): Observable<SystemConfig> {
        return this.http.post<SystemConfig>(this.apiUrl, dto);
    }

    saveConfig(key: string, value: string, scope: ConfigScope, scopeId: number, category: string = 'general') {
        return this.http.post(`${this.apiUrl}/save`, {
            key,
            value, // Ensure value is handled as string in backend or stringified here
            scope,
            scopeId,
            category
        });
    }

    getResolvedValue(key: string, scope: ConfigScope = ConfigScope.DEFAULT, scopeId: number = 0): Observable<ConfigValueResolved> {
        let params = new HttpParams()
            .set('scope', scope)
            .set('scopeId', scopeId.toString());

        return this.http.get<ConfigValueResolved>(`${this.apiUrl}/resolved/${key}`, { params });
    }

    deleteOverride(key: string, scope: ConfigScope, scopeId: number) {
        let params = new HttpParams()
            .set('key', key)
            .set('scope', scope)
            .set('scopeId', scopeId.toString());
        return this.http.delete(`${this.apiUrl}/override`, { params });
    }

    update(id: string, dto: UpdateSystemConfigDto): Observable<SystemConfig> {
        return this.http.patch<SystemConfig>(`${this.apiUrl}/${id}`, dto);
    }

    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    restartServices(): Observable<any> {
        return this.http.post(`${this.apiUrl}/restart`, {});
    }

    clearCache(): Observable<any> {
        return this.http.post(`${this.apiUrl}/clear-cache`, {});
    }

    getSystemMetrics(): Observable<any> {
        return this.http.get(`${this.apiUrl}/system-metrics`);
    }

    getNetworkInfo(): Observable<any> {
        return this.http.get(`${this.apiUrl}/network-info`);
    }

    getNetworkConfig(): Observable<any> {
        return this.http.get(`${this.apiUrl}/network-config`);
    }

    saveNetworkConfig(config: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/network-config`, config);
    }

    testNetworkConnection(): Observable<any> {
        return this.http.get(`${this.apiUrl}/network-test`);
    }

    getSecurityConfig(): Observable<any> {
        return this.http.get(`${this.apiUrl}/security-config`);
    }

    saveSecurityConfig(config: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/security-config`, config);
    }

    createBackup(): Observable<any> {
        return this.http.post(`${this.apiUrl}/backup/create`, { type: 'manual' });
    }

    getLastBackup(): Observable<any> {
        return this.http.get(`${this.apiUrl}/backup/last`);
    }

    getBackups(limit: number = 10): Observable<any> {
        return this.http.get(`${this.apiUrl}/backups?limit=${limit}`);
    }
}
