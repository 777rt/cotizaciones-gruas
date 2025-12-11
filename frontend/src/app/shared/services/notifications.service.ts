import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export enum AlertType {
    CRITICAL = 'critical',
    WARNING = 'warning',
    INFO = 'info'
}

export enum TriggerSource {
    LICENSE = 'license',
    SECURITY = 'security',
    SYSTEM = 'system',
    TRANSACTION = 'transaction',
    LOGIN = 'login'
}

export interface SystemAlert {
    id: number;
    type: AlertType;
    title: string;
    message: string;
    isRead: boolean;
    triggerSource: TriggerSource;
    createdAt: string;
}

export interface AlertConfig {
    id: number;
    userId: number;
    triggerSource: TriggerSource;
    emailEnabled: boolean;
    smsEnabled: boolean;
    inAppEnabled: boolean;
    frequency: string;
}

export interface UpdateConfigDto {
    triggerSource: TriggerSource;
    emailEnabled?: boolean;
    smsEnabled?: boolean;
    inAppEnabled?: boolean;
    frequency?: string;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationsService {
    private apiUrl = `${environment.apiUrl}/notifications`;

    constructor(private http: HttpClient) { }

    getAlerts(): Observable<SystemAlert[]> {
        return this.http.get<SystemAlert[]>(`${this.apiUrl}/alerts`);
    }

    markAsRead(id: number): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/alerts/${id}/read`, {});
    }

    getConfig(): Observable<AlertConfig[]> {
        return this.http.get<AlertConfig[]>(`${this.apiUrl}/config`);
    }

    updateConfig(config: UpdateConfigDto): Observable<AlertConfig> {
        return this.http.put<AlertConfig>(`${this.apiUrl}/config`, config);
    }

    checkTriggers(): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.apiUrl}/check-triggers`, {});
    }
}
