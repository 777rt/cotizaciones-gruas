import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Asset {
    id: string;
    filename: string;
    type: string;
    size: number;
    url: string;
    folder: string;
    dimensions?: string;
    tags: string[];
    createdAt: string;
}

@Injectable({
    providedIn: 'root'
})
export class DamService {
    private apiUrl = `${environment.apiUrl}/dam`;

    constructor(private http: HttpClient) { }

    getAssets(folder?: string): Observable<Asset[]> {
        let params = {};
        if (folder) params = { folder };
        return this.http.get<Asset[]>(`${this.apiUrl}/assets`, { params });
    }

    upload(asset: Partial<Asset>): Observable<Asset> {
        return this.http.post<Asset>(`${this.apiUrl}/assets/upload`, asset);
    }

    delete(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/assets/${id}`);
    }

    optimize(id: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/assets/${id}/optimize`, {});
    }
}
