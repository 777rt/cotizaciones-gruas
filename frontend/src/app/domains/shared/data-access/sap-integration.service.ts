import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

// Estructura oficial de mapeo para SAP S/4HANA (Material Management)
export interface SapMaterialRaw {
    Material: string;            // MATNR (ej: 1000004589)
    MaterialDescription: string; // MAKTX (ej: TRAMO TORRE 12M...)
    MaterialGroup: string;       // MATKL (ej: ZGR_ESTRUC)
    BaseUnit: string;            // MEINS (ej: UN, KG)
    Plant: string;              // WERKS (ej: CL01)
    StorageLocation?: string;    // LGORT (ej: 0001)
    UnrestrictedStock: number;   // LABST (Stock libre utilización)
    StandardPrice: number;       // STPRS (Precio estándar/costo)
    Currency: string;            // WAERS (ej: CLP, USD)
}

export interface SapSyncResponse {
    success: boolean;
    timestamp: string;
    systemId: string;
    recordCount: number;
    materials: SapMaterialRaw[];
}

@Injectable({
    providedIn: 'root'
})
export class SapIntegrationService {

    constructor() { }

    /**
     * Simula una llamada RFC/OData a SAP S/4HANA para obtener el Maestro de Materiales.
     * En producción, esto llamaría a tu backend NestJS: GET /api/sap/materials
     */
    getMaterialMaster(plant: string = 'CL01'): Observable<SapSyncResponse> {
        // Datos simulados con estructura REAL de SAP
        const mockResponse: SapSyncResponse = {
            success: true,
            timestamp: new Date().toISOString(),
            systemId: 'S4P_PROD_100', // System ID _ Client
            recordCount: 3,
            materials: [
                {
                    Material: '1000004589',
                    MaterialDescription: 'TRAMO TORRE 12M REFORZADO',
                    MaterialGroup: 'ZGR_ESTRUC',
                    BaseUnit: 'UN',
                    Plant: 'CL01',
                    StorageLocation: '0001',
                    UnrestrictedStock: 20,
                    StandardPrice: 50000.00,
                    Currency: 'CLP'
                },
                {
                    Material: '2000012399',
                    MaterialDescription: 'ANCLAJE BASE TIPO E1',
                    MaterialGroup: 'ZGR_ACCES',
                    BaseUnit: 'UN',
                    Plant: 'CL01',
                    StorageLocation: '0001',
                    UnrestrictedStock: 5,
                    StandardPrice: 120000.00,
                    Currency: 'CLP'
                },
                {
                    Material: '1000004592',
                    MaterialDescription: 'BASE LASTRE HORMIGON 4.5M',
                    MaterialGroup: 'ZGR_OBRA',
                    BaseUnit: 'UN',
                    Plant: 'CL02',
                    StorageLocation: '0002',
                    UnrestrictedStock: 8,
                    StandardPrice: 80000.00,
                    Currency: 'CLP'
                },
                // Simulación de un item crítico con poco stock
                {
                    Material: '5000099881',
                    MaterialDescription: 'MOTOR ELEVACIÓN 45KW',
                    MaterialGroup: 'ZGR_REPUESTOS',
                    BaseUnit: 'UN',
                    Plant: 'CL01',
                    StorageLocation: '0001',
                    UnrestrictedStock: 1,
                    StandardPrice: 2500000.00,
                    Currency: 'CLP'
                }
            ]
        };

        // Simulamos latencia de red de 1.5 segundos (común en llamadas a ERP pesados)
        return of(mockResponse).pipe(delay(1500));
    }

    /**
     * Verifica la salud de la conexión con SAP (RFC Ping)
     */
    checkConnectionStatus(): Observable<{ status: 'ONLINE' | 'OFFLINE'; latencyMs: number }> {
        return of({ status: 'ONLINE' as const, latencyMs: 145 }).pipe(delay(500));
    }
}
