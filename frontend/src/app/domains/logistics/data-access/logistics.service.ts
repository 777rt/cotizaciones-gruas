import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '@env/environment';

export interface LogisticsKPIs {
    totalShipments: number;
    onTimeDelivery: number;
    avgDeliveryTime: number;
    exceptions: { value: number; details: string };
    otif: { value: number; trend: number };
    cycleTime: { value: number; trend: number };
    rma: { value: number; satisfaction: number };
}

export interface Shipment {
    id: number;
    trackingNumber: string;
    status: string;
    origin: string;
    destination: string;
    estimatedDelivery: Date;
    client: string;
    exception?: string;
    eta: string;
    alert?: string;
    progress: number;
}

export interface ATPResponse {
    sku: string;
    available: number;
    reserved: number;
    incoming: number;
    onHand: number;
    supply: number;
    forecast: number;
    committed: number;
    canPromise: boolean;
    atpTotal: number;
}

@Injectable({
    providedIn: 'root'
})
export class LogisticsService {
    private apiUrl = `${environment.apiUrl}/logistics`;

    constructor(private http: HttpClient) { }

    getKPIs(): Observable<LogisticsKPIs> {
        // TODO: Implement actual API call
        return of({
            totalShipments: 0,
            onTimeDelivery: 0,
            avgDeliveryTime: 0,
            exceptions: { value: 0, details: '' },
            otif: { value: 0, trend: 0 },
            cycleTime: { value: 0, trend: 0 },
            rma: { value: 0, satisfaction: 0 }
        });
    }

    getShipments(filter?: any): Observable<Shipment[]> {
        // TODO: Implement actual API call
        return of([]);
    }

    calculateATP(sku: string, strategy: string): Observable<ATPResponse> {
        // TODO: Implement actual API call
        return of({
            sku,
            available: 0,
            reserved: 0,
            incoming: 0,
            onHand: 0,
            supply: 0,
            forecast: 0,
            committed: 0,
            canPromise: false,
            atpTotal: 0
        });
    }

    resolveException(id: number): Observable<void> {
        // TODO: Implement actual API call
        return of(void 0);
    }
}
