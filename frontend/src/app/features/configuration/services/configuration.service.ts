import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum ConfigScope {
    DEFAULT = 'default',
    WEBSITE = 'website',
    STORE = 'store',
}

export interface ConfigValueResolved {
    value: string;
    scope: ConfigScope;
    scopeId: number;
    inherited: boolean;
    sourceScope?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ConfigurationService {
    private apiUrl = `${environment.apiUrl}/system-config`; // Ensure environment.apiUrl exists or adapt

    constructor(private http: HttpClient) { }

    getResolvedValue(key: string, scope: ConfigScope = ConfigScope.DEFAULT, scopeId: number = 0): Observable<ConfigValueResolved> {
        let params = new HttpParams()
            .set('scope', scope)
            .set('scopeId', scopeId.toString());

        return this.http.get<ConfigValueResolved>(`${this.apiUrl}/resolved/${key}`, { params });
    }

    saveConfig(key: string, value: string, scope: ConfigScope, scopeId: number, category: string = 'general') {
        return this.http.post(`${this.apiUrl}/save`, {
            key,
            value: JSON.stringify(value), // Ensure value is stringified if backend expects strict string, or handle object mapping
            scope,
            scopeId,
            category
        });
    }

    // Deletes the override, reverting to inherited value
    deleteOverride(key: string, scope: ConfigScope, scopeId: number) {
        let params = new HttpParams()
            .set('key', key)
            .set('scope', scope)
            .set('scopeId', scopeId.toString());
        return this.http.delete(`${this.apiUrl}/override`, { params });
    }
}
