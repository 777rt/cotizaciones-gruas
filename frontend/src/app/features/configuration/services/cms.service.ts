import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface CmsPage {
    id: string;
    title: string;
    slug: string;
    content: string;
    layout: string;
    language: string;
    status: string;
    updatedAt: string;
}

export interface Theme {
    id: string;
    name: string;
    type: string;
    responsive: boolean;
    preview: string;
}

@Injectable({
    providedIn: 'root'
})
export class CmsService {
    private apiUrl = `${environment.apiUrl}/cms`;

    constructor(private http: HttpClient) { }

    getPages(): Observable<CmsPage[]> {
        return this.http.get<CmsPage[]>(`${this.apiUrl}/pages`);
    }

    getThemes(): Observable<Theme[]> {
        return this.http.get<Theme[]>(`${this.apiUrl}/themes`);
    }

    savePage(page: Partial<CmsPage>): Observable<CmsPage> {
        if (page.id) {
            return this.http.put<CmsPage>(`${this.apiUrl}/pages/${page.id}`, page);
        } else {
            return this.http.post<CmsPage>(`${this.apiUrl}/pages`, page);
        }
    }

    deletePage(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/pages/${id}`);
    }
}
