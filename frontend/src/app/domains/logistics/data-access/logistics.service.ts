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
        return of({
            totalShipments: 1250,
            onTimeDelivery: 98.5,
            avgDeliveryTime: 2.4,
            exceptions: { value: 3, details: '+1 crítica hoy' },
            otif: { value: 95.5, trend: 2.5 },
            cycleTime: { value: 1.8, trend: 0.3 },
            rma: { value: 1.2, satisfaction: 88 }
        });
    }

    getShipments(filter: string = 'all'): Observable<Shipment[]> {
        const mockShipments: Shipment[] = [
            {
                id: 1001, trackingNumber: 'TRK-8859', status: 'EN_RUTA', origin: 'Santiago', destination: 'Antofagasta',
                estimatedDelivery: new Date(), client: 'Minera Escondida', eta: 'Mañana, 14:00', progress: 65
            },
            {
                id: 1002, trackingNumber: 'TRK-8860', status: 'RETRASADO', origin: 'Concepción', destination: 'Santiago',
                estimatedDelivery: new Date(), client: 'Constructora BioBio', exception: 'Retraso en Aduana', eta: 'Pendiente', progress: 40, alert: 'Documentación incompleta detectada por IA'
            },
            {
                id: 1003, trackingNumber: 'TRK-8861', status: 'ENTREGADO', origin: 'Santiago', destination: 'Valparaíso',
                estimatedDelivery: new Date(), client: 'Puerto Central', eta: 'Entregado hoy', progress: 100
            }
        ];

        if (filter === 'all') return of(mockShipments);
        if (filter === 'transit') return of(mockShipments.filter(s => s.status === 'EN_RUTA'));
        if (filter === 'alerts') return of(mockShipments.filter(s => s.status === 'RETRASADO'));

        return of(mockShipments);
    }

    calculateATP(sku: string, strategy: string): Observable<ATPResponse> {
        // Mock logic
        const onHand = 1500;
        const supply = 500;
        const forecast = 200;
        const committed = 800;

        let atpTotal = onHand + supply - committed;
        if (strategy === 'push') {
            atpTotal += forecast;
        }

        return of({
            sku,
            available: 1200,
            reserved: 300,
            incoming: 500,
            onHand,
            supply,
            forecast,
            committed,
            canPromise: atpTotal > 0,
            atpTotal
        });
    }

    resolveException(id: number): Observable<void> {
        // TODO: Implement actual API call
        return of(void 0);
    }
}
