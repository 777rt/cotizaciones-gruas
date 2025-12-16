import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { IntegrationsService, IntegrationConfig, IntegrationLog } from '../../../../features/configuration/services/integrations.service';

@Component({
    selector: 'app-integrations-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatChipsModule,
        MatTooltipModule,
        FormsModule
    ],
    template: `
    <div class="integrations-container">
        <mat-tab-group>
            <!-- Tab 1: Connectors Status -->
            <mat-tab label="Estado de Conectores (CRM-ERP)">
                <div class="tab-content">
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                        <mat-card *ngFor="let config of configs" class="conn-card" [class.error]="config.lastSyncStatus === 'ERROR'">
                            <mat-card-header>
                                <div mat-card-avatar class="api-avatar">API</div>
                                <mat-card-title>{{ config.systemName }}</mat-card-title>
                                <mat-card-subtitle>{{ config.type }} Endpoint</mat-card-subtitle>
                            </mat-card-header>
                            <mat-card-content class="pt-4">
                                <div class="flex justify-between text-sm mb-2">
                                    <span>Estado:</span>
                                    <span class="font-bold" [class.text-green-600]="config.isActive" [class.text-red-500]="!config.isActive">{{ config.isActive ? 'ACTIVO' : 'INACTIVO' }}</span>
                                </div>
                                <div class="flex justify-between text-sm mb-2">
                                    <span>Última Sync:</span>
                                    <span class="font-mono text-xs">{{ config.lastSyncAt | date:'mediumTime' }}</span>
                                </div>
                                <div class="flex justify-between text-sm mb-4">
                                    <span>Resultado:</span>
                                    <span class="status-pill" [class.success]="config.lastSyncStatus === 'SUCCESS'" [class.error]="config.lastSyncStatus !== 'SUCCESS'">
                                        {{ config.lastSyncStatus || 'PENDING' }}
                                    </span>
                                </div>
                            </mat-card-content>
                            <mat-card-actions align="end">
                                <button mat-button color="primary" [disabled]="loading[config.systemName]" (click)="triggerSync(config.systemName)">
                                    <mat-icon [class.spin]="loading[config.systemName]">sync</mat-icon> {{ loading[config.systemName] ? 'Sincronizando...' : 'Forzar Sync' }}
                                </button>
                            </mat-card-actions>
                        </mat-card>
                    </div>

                    <h3 class="text-md font-bold mb-2 text-gray-700">Bitácora de Sincronización (Últimos Eventos)</h3>
                     <div class="mat-elevation-z2 rounded overflow-hidden">
                        <table mat-table [dataSource]="logs" class="w-full">
                            <ng-container matColumnDef="time">
                                <th mat-header-cell *matHeaderCellDef> Hora </th>
                                <td mat-cell *matCellDef="let log" class="text-xs text-gray-500"> {{ log.timestamp | date:'medium' }} </td>
                            </ng-container>
                             <ng-container matColumnDef="system">
                                <th mat-header-cell *matHeaderCellDef> Sistema </th>
                                <td mat-cell *matCellDef="let log" class="font-medium"> {{ log.systemName }} </td>
                            </ng-container>
                            <ng-container matColumnDef="action">
                                <th mat-header-cell *matHeaderCellDef> Acción </th>
                                <td mat-cell *matCellDef="let log"> {{ log.action }} </td>
                            </ng-container>
                             <ng-container matColumnDef="status">
                                <th mat-header-cell *matHeaderCellDef> Estado </th>
                                <td mat-cell *matCellDef="let log"> 
                                    <span class="status-bg" [class.success]="log.status === 'SUCCESS'" [class.error]="log.status === 'FAILURE'">{{ log.status }}</span>
                                </td>
                            </ng-container>
                            <ng-container matColumnDef="latency">
                                <th mat-header-cell *matHeaderCellDef> Latencia </th>
                                <td mat-cell *matCellDef="let log" class="font-mono text-xs"> {{ log.latencyMs }}ms </td>
                            </ng-container>

                            <tr mat-header-row *matHeaderRowDef="['time', 'system', 'action', 'status', 'latency']"></tr>
                            <tr mat-row *matRowDef="let row; columns: ['time', 'system', 'action', 'status', 'latency'];"></tr>
                        </table>
                     </div>
                </div>
            </mat-tab>

            <!-- Tab 2: Mapping & Triggers -->
            <mat-tab label="Mapeo de Datos y Disparadores">
                <div class="tab-content">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Mapping Card -->
                        <mat-card>
                            <mat-card-header><mat-card-title>Mapeo de Campos (CRM <-> ERP)</mat-card-title></mat-card-header>
                            <mat-card-content class="pt-4">
                                <p class="text-sm text-gray-500 mb-4">Define cómo se traducen los objetos entre sistemas.</p>
                                <div class="mapping-item">
                                    <div class="flex justify-between items-center bg-gray-50 p-2 rounded mb-2 border border-blue-200">
                                        <span class="font-mono text-xs text-blue-800">Quotator.Client.RUT</span>
                                        <mat-icon class="text-gray-400 text-sm">arrow_forward</mat-icon>
                                        <span class="font-mono text-xs text-green-800">SAP.BusinessPartner.TaxID</span>
                                    </div>
                                    <div class="flex justify-between items-center bg-gray-50 p-2 rounded mb-2 border">
                                        <span class="font-mono text-xs text-blue-800">Quotator.Order.Items</span>
                                        <mat-icon class="text-gray-400 text-sm">arrow_forward</mat-icon>
                                        <span class="font-mono text-xs text-green-800">SAP.SalesOrder.LineItems</span>
                                    </div>
                                </div>
                                <button mat-stroked-button class="w-full mt-2">Editar Mapeos</button>
                            </mat-card-content>
                        </mat-card>

                        <!-- Workflow Triggers -->
                         <mat-card>
                            <mat-card-header><mat-card-title>Automatización de Flujos</mat-card-title></mat-card-header>
                            <mat-card-content class="pt-4">
                                <div class="trigger-item mb-4 pb-2 border-b">
                                    <div class="flex items-center gap-2 mb-1">
                                        <mat-icon class="text-green-600">check_circle</mat-icon>
                                        <span class="font-medium">Cotización Aceptada</span>
                                    </div>
                                    <div class="ml-8 text-sm text-gray-600">
                                        <div class="flex items-center gap-1"><mat-icon class="text-xs">arrow_right</mat-icon> Crear Pedido en SAP</div>
                                        <div class="flex items-center gap-1"><mat-icon class="text-xs">arrow_right</mat-icon> Notificar Logística (Email)</div>
                                        <div class="flex items-center gap-1"><mat-icon class="text-xs">arrow_right</mat-icon> Reservar Stock WMS</div>
                                    </div>
                                </div>
                                <button mat-stroked-button color="accent" class="w-full">Configurar Disparadores</button>
                            </mat-card-content>
                        </mat-card>
                    </div>
                </div>
            </mat-tab>
            
            <!-- Tab 3: Supply Chain Monitor -->
            <mat-tab label="Visibilidad de Cadena de Suministro">
                 <div class="tab-content">
                     <div class="grid grid-cols-3 gap-4 mb-4">
                         <div class="info-box bg-blue-50">
                             <div class="val">98.5%</div>
                             <div class="lbl">Precisión de Inventario</div>
                         </div>
                          <div class="info-box bg-green-50">
                             <div class="val">12</div>
                             <div class="lbl">Órdenes en Proceso</div>
                         </div>
                          <div class="info-box bg-yellow-50">
                             <div class="val">2</div>
                             <div class="lbl">Alertas de Stock Bajo</div>
                         </div>
                     </div>
                     <div class="alert-box flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded text-yellow-800">
                         <mat-icon>warning</mat-icon>
                         <div>
                             <strong>Retraso Detectado en API Logística</strong>
                             <p class="text-xs">La latencia con el proveedor de transporte aumentó a 1200ms en los últimos 15 min.</p>
                         </div>
                     </div>
                 </div>
            </mat-tab>

        </mat-tab-group>
    </div>
  `,
    styles: [`
    .integrations-container { padding-top: 1rem; }
    .tab-content { padding: 1.5rem 0; }
    
    .conn-card { border-top: 4px solid #43a047; }
    .conn-card.error { border-top-color: #e53935; }

    .api-avatar {
        background: #eee; color: #555;
        font-size: 10px; display: flex; align-items: center; justify-content: center; font-weight: bold;
    }
    
    .status-pill {
        padding: 2px 8px; border-radius: 10px; font-size: 0.7rem; font-weight: bold;
        background: #eee; color: #666;
    }
    .status-pill.success { background: #d1fae5; color: #065f46; }
    .status-pill.error { background: #fee2e2; color: #991b1b; }

    .status-bg { padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 600; }
    .status-bg.success { background: #dcfce7; color: #166534; }
    .status-bg.error { background: #fee2e2; color: #991b1b; }

    .spin { animation: spin 1s linear infinite; }
    @keyframes spin { 100% { transform: rotate(360deg); } }

    .info-box { padding: 1rem; border-radius: 8px; text-align: center; }
    .info-box .val { font-size: 1.5rem; font-weight: bold; color: #333; }
    .info-box .lbl { font-size: 0.75rem; text-transform: uppercase; color: #666; letter-spacing: 0.5px; }
  `]
})
export class IntegrationsManagerComponent implements OnInit {
    configs: IntegrationConfig[] = [];
    logs: IntegrationLog[] = [];
    loading: { [key: string]: boolean } = {};

    constructor(private intService: IntegrationsService) { }

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.intService.getConfig().subscribe(d => {
            this.configs = d;
            // If empty, init mock data
            if (d.length === 0) this.initMockData();
        });
        this.intService.getLogs().subscribe(d => this.logs = d);
    }

    initMockData() {
        // Just for demo if DB is empty
        this.configs = [
            { id: 1, systemName: 'SAP S/4HANA', endpointUrl: 'https://api.sap.corp/v1', type: 'REST', isActive: true, syncIntervalSeconds: 300, lastSyncStatus: 'SUCCESS', lastSyncAt: new Date().toISOString() },
            { id: 2, systemName: 'Salesforce CRM', endpointUrl: 'https://na1.salesforce.com', type: 'SOAP', isActive: true, syncIntervalSeconds: 60, lastSyncStatus: 'SUCCESS', lastSyncAt: new Date().toISOString() },
            { id: 3, systemName: 'WMS Logistics', endpointUrl: 'https://wms.internal', type: 'REST', isActive: false, syncIntervalSeconds: 900, lastSyncStatus: 'PENDING', lastSyncAt: new Date().toISOString() }
        ] as any;
    }

    triggerSync(system: string) {
        this.loading[system] = true;
        this.intService.triggerSync(system).subscribe({
            next: (res) => {
                this.loading[system] = false;
                this.loadData(); // refresh logs and status
            },
            error: () => this.loading[system] = false
        });
    }
}
