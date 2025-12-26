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
import { SapIntegrationService, SapMaterialRaw } from '@app/shared/data-access/sap-integration.service';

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
    templateUrl: './asset-manager.component.html',
    styleUrls: ['./asset-manager.component.css']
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
            next: (status: any) => {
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
            next: (response: any) => {
                if (response.success) {
                    this.components = response.materials.map((mat: SapMaterialRaw) => this.mapSapToComponent(mat));
                    this.lastSyncTime = new Date();

                    // Update KPIs
                    this.totalMaterials = this.components.length;
                    this.totalValuation = this.components.reduce((acc, curr) => acc + (curr.stockDisponible * curr.costoArriendo), 0);

                    this.snackBar.open(`Sincronización Exitosa: \${this.components.length} materiales actualizados desde SAP.`, 'OK', { duration: 4000 });
                }
                this.isLoading = false;
            },
            error: (err: any) => {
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
