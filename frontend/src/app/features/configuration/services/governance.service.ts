import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface GovernancePolicy {
    id: number;
    actionName: string;
    requiresApproval: boolean;
    approverRole: string;
    auditEnabled: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class GovernanceService {
    private apiUrl = `${environment.apiUrl}/governance`;

    constructor(private http: HttpClient) { }

    getPolicies(): Observable<GovernancePolicy[]> { return this.http.get<GovernancePolicy[]>(`${this.apiUrl}/policies`); }
    updatePolicy(id: number, data: Partial<GovernancePolicy>): Observable<any> { return this.http.put(`${this.apiUrl}/policies/${id}`, data); }

    getAuditLogs(): Observable<any[]> { return this.http.get<any[]>(`${this.apiUrl}/audit-logs`); }
    getRoadmap(): Observable<any> { return this.http.get<any>(`${this.apiUrl}/roadmap`); }
}
