import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ChatbotResponse {
    text: string;
    action?: {
        label: string;
        route: string;
    };
    fallback?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ChatbotService {
    private apiUrl = `${environment.apiUrl}/chatbot`;

    constructor(private http: HttpClient) { }

    ask(question: string, context?: string): Observable<ChatbotResponse> {
        return this.http.post<ChatbotResponse>(`${this.apiUrl}/ask`, { question, context });
    }
}
