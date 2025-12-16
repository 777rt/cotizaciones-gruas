import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';

// Importamos el servicio de integración SAP
import { SapIntegrationService, SapMaterialRaw } from '../../../../core/services/sap-integration.service';

// Mock Interfaces equivalent to Backend Entities (Visual Model)
interface ComponentAsset {
    id: number;
    sapId: string;    // SAP Material ID
    nombre: string;
    tipo: string;     // SAP MAterial Group
    plant: string;    // SAP Plant
    stockTotal: number;
    stockDisponible: number;
    costoArriendo: number;
}

@Component({
    selector: 'app-asset-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatChipsModule,
        MatTooltipModule,
        MatDialogModule,
        MatTabsModule,
        MatProgressBarModule,
        FormsModule
    ],
    // ... template remains exactly the same ...
    template: `
    <div class="asset-manager-container">
        
        <!-- Header con Resumen Visual (KPIs dinámicos) -->
        <div class="kpi-grid">
            <div class="kpi-card text-blue">
                <div class="kpi-icon"><mat-icon>inventory_2</mat-icon></div>
                <div class="kpi-data">
                    <span class="kpi-value">{{ totalMaterials }}</span>
                    <span class="kpi-label">Materiales Sincronizados</span>
                </div>
            </div>
            <div class="kpi-card text-green">
                <div class="kpi-icon"><mat-icon>check_circle</mat-icon></div>
                <div class="kpi-data">
                    <span class="kpi-value">{{ connectionStatus }}</span>
                    <span class="kpi-label">Estado Conexión ERP</span>
                </div>
            </div>
            <div class="kpi-card text-purple">
                <div class="kpi-icon"><mat-icon>monetization_on</mat-icon></div>
                <div class="kpi-data">
                    <span class="kpi-value">\${{ totalValuation | number:'1.0-0' }}</span>
                    <span class="kpi-label">Valorización Stock (SAP)</span>
                </div>
            </div>
        </div>

        <mat-tab-group mat-stretch-tabs="false" mat-align-tabs="start" animationDuration="0ms">
            <!-- Tab 1: Config & Validation Rules -->
            <mat-tab>
                <ng-template mat-tab-label>
                    <mat-icon class="tab-icon">gavel</mat-icon> Reglas de Validación
                </ng-template>
                <div class="tab-content fade-in">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                         <!-- Card: Operational Limits -->
                        <mat-card class="premium-card">
                            <mat-card-header>
                                <div mat-card-avatar class="avatar-square bg-orange-100 text-orange-600">
                                    <mat-icon>warning</mat-icon>
                                </div>
                                <mat-card-title>Límites Operativos</mat-card-title>
                                <mat-card-subtitle>Control de seguridad en cotizaciones</mat-card-subtitle>
                            </mat-card-header>
                            <mat-card-content class="pt-6">
                                <div class="rule-row">
                                    <div class="rule-info">
                                        <div class="rule-title">Sobrecarga Nivel A4</div>
                                        <div class="rule-desc">Acción al exceder carga estándar</div>
                                    </div>
                                    <div class="rule-action">
                                        <select class="modern-select">
                                            <option>Recargo Automático (+15%)</option>
                                            <option>Bloquear Cotización</option>
                                            <option>Solo Advertencia</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="divider"></div>
                                <div class="rule-row">
                                    <div class="rule-info">
                                        <div class="rule-title">Grúas en Mantención</div>
                                        <div class="rule-desc">Permitir cotizar equipos en taller</div>
                                    </div>
                                    <div class="rule-action">
                                        <!-- Mock Toggle visual -->
                                        <div class="toggle-wrapper">
                                            <span class="text-xs font-bold text-red-500 mr-2">BLOCK</span>
                                            <div class="mock-switch off"></div>
                                        </div>
                                    </div>
                                </div>
                            </mat-card-content>
                        </mat-card>

                        <!-- Card: Sync Status (SAP S/4HANA Config) -->
                        <mat-card class="premium-card">
                            <mat-card-header>
                                <div mat-card-avatar class="avatar-square bg-blue-900 text-white">
                                    <span class="font-bold text-xs">SAP</span>
                                </div>
                                <mat-card-title>Conector SAP S/4HANA</mat-card-title>
                                <mat-card-subtitle>Integración OData / RFC</mat-card-subtitle>
                            </mat-card-header>
                            <mat-card-content class="pt-6">
                                <div class="sync-status hover-effect">
                                    <div class="flex items-center justify-between mb-2">
                                        <span class="font-medium text-gray-700">Estado de Enlace</span>
                                        <span class="badge success pulsing" [class.error]="connectionStatus === 'OFFLINE'">{{ connectionStatus }}</span>
                                    </div>
                                    <div class="sync-meta font-mono text-xs">
                                        <div><strong class="text-gray-500">System ID:</strong> {{ systemId }}</div>
                                        <div><strong class="text-gray-500">Latency:</strong> {{ latency }}ms</div>
                                        <div><strong class="text-gray-500">Auth:</strong> OAuth2 mTLS</div>
                                    </div>
                                    <div class="divider"></div>
                                    <div class="sync-meta">
                                        <mat-icon inline class="text-gray-400">history</mat-icon> 
                                        <span>Última réplica de Materiales: <strong>{{ lastSyncTime | date:'mediumTime' }}</strong></span>
                                    </div>
                                </div>
                                <div class="flex gap-2 mt-4">
                                    <button mat-stroked-button class="flex-1 text-xs">Logs RFC</button>
                                    <button mat-stroked-button color="primary" class="flex-1 text-xs btn-premium" 
                                        (click)="syncFromSap()" [disabled]="isLoading">
                                        <mat-icon [class.spin]="isLoading">sync</mat-icon> {{ isLoading ? 'Sincronizando...' : 'Sync Maestro' }}
                                    </button>
                                </div>
                            </mat-card-content>
                        </mat-card>
                    </div>
                </div>
            </mat-tab>

            <!-- Tab 2: Components Catalog (SAP Material Master) -->
            <mat-tab>
                <ng-template mat-tab-label>
                    <mat-icon class="tab-icon">dns</mat-icon> Maestro de Materiales (SAP)
                </ng-template>
                <div class="tab-content fade-in">
                     <div class="actions-header">
                         <div class="header-text">
                             <h3>Inventario de Componentes</h3>
                             <p>Materiales sincronizados desde Módulo MM (Materials Management).</p>
                         </div>
                         <button mat-raised-button color="primary" class="btn-premium shadow-lg" (click)="syncFromSap()" [disabled]="isLoading">
                            <mat-icon>cloud_download</mat-icon> Refrescar de SAP
                         </button>
                    </div>
                    
                    <!-- Loading State -->
                    <mat-progress-bar *ngIf="isLoading" mode="indeterminate" class="mb-4"></mat-progress-bar>

                    <div class="table-container mat-elevation-z4">
                        <table mat-table [dataSource]="components" class="w-full premium-table">
                            
                            <!-- SAP ID Column -->
                            <ng-container matColumnDef="sapId">
                                <th mat-header-cell *matHeaderCellDef> Material ID </th>
                                <td mat-cell *matCellDef="let comp"> 
                                    <span class="font-mono text-xs font-bold text-blue-800 bg-blue-50 px-2 py-1 rounded">
                                        {{ comp.sapId }}
                                    </span>
                                </td>
                            </ng-container>

                            <!-- Nombre y Tipo -->
                            <ng-container matColumnDef="nombre">
                                <th mat-header-cell *matHeaderCellDef> Descripción Material </th>
                                <td mat-cell *matCellDef="let comp"> 
                                    <div class="flex items-center gap-3">
                                        <div class="flex flex-col">
                                            <span class="font-bold text-gray-800 text-sm">{{ comp.nombre }}</span>
                                            <span class="text-xs text-cool-gray-500 flex items-center gap-1">
                                                <mat-icon inline style="font-size:12px; height:12px; width:12px">category</mat-icon> 
                                                Grp: {{ comp.tipo }}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                            </ng-container>

                            <!-- Stock Visual with Plant -->
                            <ng-container matColumnDef="stock">
                                <th mat-header-cell *matHeaderCellDef> Stock ATP (Plant) </th>
                                <td mat-cell *matCellDef="let comp">
                                    <div class="flex flex-col w-40">
                                        <div class="flex justify-between text-xs mb-1">
                                            <span class="font-bold text-gray-700">{{comp.stockDisponible}} UN</span>
                                            <span class="text-gray-400 text-[10px] uppercase tracking-wide">{{comp.plant}}</span>
                                        </div>
                                        <mat-progress-bar mode="determinate" class="rounded-process"
                                            [value]="(comp.stockDisponible / comp.stockTotal) * 100"
                                            [color]="getStockColor(comp.stockDisponible, comp.stockTotal)">
                                        </mat-progress-bar>
                                    </div>
                                </td>
                            </ng-container>

                            <!-- Costos -->
                            <ng-container matColumnDef="costos">
                                <th mat-header-cell *matHeaderCellDef> Precio Lista (SD) </th>
                                <td mat-cell *matCellDef="let comp">
                                    <span class="price-badge">
                                        \${{ comp.costoArriendo | number }}
                                    </span>
                                </td>
                            </ng-container>

                            <!-- Actions -->
                            <ng-container matColumnDef="actions">
                                <th mat-header-cell *matHeaderCellDef> </th>
                                <td mat-cell *matCellDef="let comp" class="text-right pr-4">
                                    <button mat-icon-button class="text-gray-400 hover:text-blue-600" matTooltip="Ver en SAP GUI">
                                        <mat-icon>open_in_new</mat-icon>
                                    </button>
                                </td>
                            </ng-container>

                            <tr mat-header-row *matHeaderRowDef="displayedColumnsComponents"></tr>
                            <tr mat-row *matRowDef="let row; columns: displayedColumnsComponents;" class="hover-row"></tr>
                        </table>
                        
                        <!-- Empty State -->
                         <div *ngIf="!isLoading && components.length === 0" class="p-8 text-center text-gray-500">
                            <mat-icon class="text-4xl mb-2 text-gray-300">cloud_off</mat-icon>
                            <p>No hay datos sincronizados. Conecte con SAP para poblar el maestro.</p>
                        </div>

                    </div>
                </div>
            </mat-tab>
            
        </mat-tab-group>
    </div>
    `,
    // Styles remain the same
    styles: [`
    .asset-manager-container { 
        padding-top: 0.5rem; 
        font-family: 'Inter', sans-serif;
    }
    .kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }
    .kpi-card {
        background: white;
        border-radius: 12px;
        padding: 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03);
        border: 1px solid rgba(0,0,0,0.03);
        transition: transform 0.2s;
    }
    .kpi-card:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
    .kpi-icon {
        width: 48px; height: 48px;
        border-radius: 12px;
        display: flex; align-items: center; justify-content: center;
        background: #f3f4f6;
    }
    .kpi-card.text-blue .kpi-icon { background: #eff6ff; color: #3b82f6; }
    .kpi-card.text-green .kpi-icon { background: #dcfce7; color: #22c55e; }
    .kpi-card.text-purple .kpi-icon { background: #f3e8ff; color: #a855f7; }
    .kpi-data { display: flex; flex-direction: column; }
    .kpi-value { font-size: 1.5rem; font-weight: 700; color: #111827; line-height: 1.2; }
    .kpi-label { font-size: 0.75rem; color: #6b7280; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }
    
    .tab-content { padding: 1.5rem 0; }
    .tab-icon { margin-right: 8px; font-size: 20px; width: 20px; height: 20px; }
    .fade-in { animation: fadeIn 0.4s ease-in-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }

    .premium-card {
        border-radius: 16px;
        box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
        border: 1px solid #f3f4f6;
        overflow: hidden;
    }
    .avatar-square {
        border-radius: 8px; 
        display: flex; align-items: center; justify-content: center;
    }
    
    .rule-row {
        display: flex; justify-content: space-between; align-items: center;
        padding: 0.75rem 0;
    }
    .rule-title { font-weight: 600; color: #374151; font-size: 0.95rem; }
    .rule-desc { font-size: 0.8rem; color: #9ca3af; }
    .divider { height: 1px; background: #f3f4f6; margin: 0.5rem 0; }
    .modern-select {
        padding: 0.5rem 2rem 0.5rem 1rem;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        background-color: #f9fafb;
        font-size: 0.85rem;
        color: #4b5563;
        cursor: pointer;
        outline: none;
    }
    .modern-select:focus { border-color: #3b82f6; ring: 2px solid #93c5fd; }
    
    .mock-switch {
        width: 36px; height: 20px;
        background: #e5e7eb;
        border-radius: 20px;
        position: relative;
        cursor: pointer;
    }
    .mock-switch::after {
        content: ''; position: absolute;
        width: 16px; height: 16px;
        background: white;
        border-radius: 50%;
        top: 2px; left: 2px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    .toggle-wrapper { display: flex; align-items: center; }

    .sync-status {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 1rem;
        transition: all 0.2s;
    }
    .hover-effect:hover { border-color: #cbd5e1; background: #f1f5f9; }
    .badge { padding: 4px 8px; border-radius: 6px; font-size: 0.65rem; font-weight: 700; }
    .badge.success { background: #dcfce7; color: #15803d; }
    .badge.error { background: #fee2e2; color: #991b1b; }
    .pulsing { animation: pulse 2s infinite; }
    @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.6; } 100% { opacity: 1; } }
    .sync-meta { font-size: 0.75rem; color: #64748b; margin-top: 4px; display: flex; align-items: center; gap: 4px; }
    
    .actions-header { 
        display: flex; justify-content: space-between; align-items: center; 
        margin-bottom: 2rem; 
    }
    .header-text h3 { margin: 0; font-size: 1.25rem; color: #1f2937; font-weight: 700; }
    .header-text p { margin: 4px 0 0; color: #6b7280; font-size: 0.9rem; }
    .btn-premium { border-radius: 8px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; font-size: 0.8rem; }

    .table-container { border-radius: 12px; overflow: hidden; background: white; }
    .premium-table th { 
        background-color: #f9fafb; 
        color: #6b7280; 
        font-size: 0.75rem; 
        text-transform: uppercase; 
        letter-spacing: 0.5px; 
        font-weight: 600;
        padding: 1rem;
    }
    .premium-table td { padding: 1rem; border-bottom: 1px solid #f3f4f6; }
    .hover-row:hover { background-color: #f9fafb; }
    
    .price-badge {
        font-family: 'Roboto Mono', monospace;
        font-size: 0.85rem;
        background: #f3f4f6;
        padding: 4px 8px;
        border-radius: 6px;
        color: #374151;
        font-weight: 600;
        border: 1px solid #e5e7eb;
    }
    .spin { animation: spin 1s linear infinite; }
    @keyframes spin { 100% { transform: rotate(360deg); } }
    `]
})
export class AssetManagerComponent implements OnInit {

    // Component State
    components: ComponentAsset[] = [];
    isLoading = false;
    connectionStatus: 'ONLINE' | 'OFFLINE' | 'CONNECTING' = 'CONNECTING';
    systemId = 'Not connected';
    latency = 0;
    lastSyncTime: Date | null = null;

    // Computed KPIs
    totalMaterials = 0;
    totalValuation = 0;

    displayedColumnsComponents: string[] = ['sapId', 'nombre', 'stock', 'costos', 'actions'];

    constructor(
        private sapService: SapIntegrationService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit() {
        this.checkSapConnection();
        // Auto-load data if connection is good (simulated)
        setTimeout(() => {
            if (this.connectionStatus === 'ONLINE') {
                this.syncFromSap();
            }
        }, 1000);
    }

    checkSapConnection() {
        this.sapService.checkConnectionStatus().subscribe({
            next: (status) => {
                this.connectionStatus = status.status;
                this.latency = status.latencyMs;
                this.systemId = 'S4P_PROD_100'; // Mocked for now, assumes successful handshake
            },
            error: () => {
                this.connectionStatus = 'OFFLINE';
            }
        });
    }

    syncFromSap() {
        this.isLoading = true;
        this.sapService.getMaterialMaster('CL01').subscribe({
            next: (response) => {
                if (response.success) {
                    this.components = response.materials.map(mat => this.mapSapToComponent(mat));
                    this.lastSyncTime = new Date();

                    // Update KPIs
                    this.totalMaterials = this.components.length;
                    this.totalValuation = this.components.reduce((acc, curr) => acc + (curr.stockDisponible * curr.costoArriendo), 0);

                    this.snackBar.open(`Sincronización Exitosa: ${this.components.length} materiales actualizados desde SAP.`, 'OK', { duration: 4000 });
                }
                this.isLoading = false;
            },
            error: (err) => {
                console.error('SAP Sync Error:', err);
                this.snackBar.open('Error al conectar con SAP RFC. Verifique VPN.', 'Cerrar', { duration: 5000 });
                this.isLoading = false;
            }
        });
    }

    private mapSapToComponent(sapMat: SapMaterialRaw): ComponentAsset {
        // Adapter Pattern: Convert SAP Ugly Data to Nice Frontend Data
        // Assume default total stock is unrestricted + 20% buffer for this demo
        const total = Math.floor(sapMat.UnrestrictedStock * 1.2);

        return {
            id: parseInt(sapMat.Material), // Simplified ID generation
            sapId: sapMat.Material,
            nombre: sapMat.MaterialDescription,
            tipo: sapMat.MaterialGroup,
            plant: `${sapMat.Plant} - ${sapMat.StorageLocation || 'Main'}`,
            stockDisponible: sapMat.UnrestrictedStock,
            stockTotal: total > 0 ? total : 10, // Avoid div by zero
            costoArriendo: sapMat.StandardPrice
        };
    }

    getStockColor(avail: number, total: number) {
        if (total === 0) return 'warn';
        const ratio = avail / total;
        if (ratio > 0.5) return 'primary';
        if (ratio > 0.2) return 'accent';
        return 'warn';
    }
}
