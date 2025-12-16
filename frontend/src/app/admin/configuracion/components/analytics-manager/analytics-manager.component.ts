import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSliderModule } from '@angular/material/slider';
import { FormsModule } from '@angular/forms';
import { AnalyticsService, KpiTarget } from '../../../../features/configuration/services/analytics.service';

@Component({
    selector: 'app-analytics-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatProgressBarModule,
        MatSliderModule,
        FormsModule
    ],
    template: `
    <div class="analytics-container">
        <mat-tab-group>
            <!-- Tab 1: Sales & Funnel -->
            <mat-tab label="Analítica Comercial y Funnel">
                <div class="tab-content" *ngIf="salesData">
                    <!-- Funnel Chart (Visual HTML CSS) -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <mat-card>
                            <mat-card-header><mat-card-title>Embudo de Conversión</mat-card-title></mat-card-header>
                            <mat-card-content class="pt-6">
                                <div class="funnel-container">
                                    <div class="funnel-step step-1">
                                        <span>Leads</span>
                                        <strong>{{ salesData.funnel.leads }}</strong>
                                    </div>
                                    <div class="funnel-step step-2">
                                        <span>Propuestas</span>
                                        <strong>{{ salesData.funnel.proposals }}</strong>
                                        <small class="text-white opacity-80 pl-2">({{ (salesData.funnel.proposals/salesData.funnel.leads*100).toFixed(0) }}%)</small>
                                    </div>
                                    <div class="funnel-step step-3">
                                        <span>Negociación</span>
                                        <strong>{{ salesData.funnel.negotiation }}</strong>
                                    </div>
                                    <div class="funnel-step step-4">
                                        <span>Cerrado</span>
                                        <strong>{{ salesData.funnel.closed }}</strong>
                                    </div>
                                </div>
                            </mat-card-content>
                        </mat-card>

                        <!-- Churn Analysis -->
                        <mat-card>
                            <mat-card-header><mat-card-title>Causas de Abandono (Churn)</mat-card-title></mat-card-header>
                            <mat-card-content class="pt-4">
                                <div *ngFor="let item of salesData.churnReason" class="mb-3">
                                    <div class="flex justify-between text-sm mb-1">
                                        <span>{{ item.reason }}</span>
                                        <span>{{ item.count }}</span>
                                    </div>
                                    <mat-progress-bar mode="determinate" [value]="(item.count / 31)*100" color="warn"></mat-progress-bar>
                                </div>
                                <div class="mt-4 p-3 bg-red-50 text-red-800 text-sm rounded border border-red-100 flex gap-2">
                                    <mat-icon>trending_down</mat-icon>
                                    <p>El precio sigue siendo la principal causa de fricción. Considere revisar las reglas de descuento automático.</p>
                                </div>
                            </mat-card-content>
                        </mat-card>
                    </div>
                </div>
            </mat-tab>

            <!-- Tab 2: Operations & Assets -->
            <mat-tab label="KPIs de Operaciones (OEE/MTTR)">
                <div class="tab-content" *ngIf="opsData">
                    <div class="grid grid-cols-3 gap-4 mb-6">
                        <mat-card class="kpi-card">
                            <div class="kpi-val text-blue-600">{{ opsData.oeeGlobal }}%</div>
                            <div class="kpi-lbl">OEE Global</div>
                        </mat-card>
                        <mat-card class="kpi-card">
                            <div class="kpi-val text-orange-600">{{ opsData.mttrGlobal }}h</div>
                            <div class="kpi-lbl">MTTR (Reparación)</div>
                        </mat-card>
                        <mat-card class="kpi-card">
                            <div class="kpi-val text-green-600">{{ opsData.mtbfGlobal }}h</div>
                            <div class="kpi-lbl">MTBF (Fiabilidad)</div>
                        </mat-card>
                    </div>

                    <h3 class="text-md font-bold mb-2">Salud de la Flota</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <mat-card *ngFor="let asset of opsData.assetHealth" [class.border-l-4]="true" [class.border-green-500]="asset.status === 'GOOD'" [class.border-red-500]="asset.status === 'CRITICAL'">
                            <mat-card-content class="pt-4">
                                <div class="flex justify-between items-center mb-2">
                                    <span class="font-bold">{{ asset.name }}</span>
                                    <span class="text-xs px-2 py-1 rounded" [class.bg-green-100]="asset.status === 'GOOD'" [class.bg-red-100]="asset.status === 'CRITICAL'">{{ asset.status }}</span>
                                </div>
                                <div class="text-sm text-gray-500 mb-1">Índice de Salud</div>
                                <mat-progress-bar mode="determinate" [value]="asset.health" [color]="asset.status === 'GOOD' ? 'primary' : 'warn'"></mat-progress-bar>
                                <div class="text-right text-xs mt-1">{{ asset.health }}%</div>
                            </mat-card-content>
                        </mat-card>
                    </div>
                </div>
            </mat-tab>

            <!-- Tab 3: Configuration (Targets) -->
            <mat-tab label="Configuración de Metas KPI">
                 <div class="tab-content">
                     <p class="text-sm text-gray-600 mb-4">Defina los umbrales que disparan alertas gerenciales.</p>
                     
                     <div class="mat-elevation-z2 rounded overflow-hidden">
                        <table mat-table [dataSource]="kpis" class="w-full">
                            <ng-container matColumnDef="name">
                                <th mat-header-cell *matHeaderCellDef> KPI </th>
                                <td mat-cell *matCellDef="let k"> {{ k.name }} </td>
                            </ng-container>
                             <ng-container matColumnDef="target">
                                <th mat-header-cell *matHeaderCellDef> Meta Objetiva </th>
                                <td mat-cell *matCellDef="let k"> 
                                    <span class="font-bold font-mono">{{ k.targetValue }} {{ k.unit }}</span>
                                </td>
                            </ng-container>
                             <ng-container matColumnDef="threshold">
                                <th mat-header-cell *matHeaderCellDef> Umbral Alerta </th>
                                <td mat-cell *matCellDef="let k"> 
                                    <span class="text-red-600 font-mono">{{ k.warningThreshold }} {{ k.unit }}</span>
                                </td>
                            </ng-container>
                             <ng-container matColumnDef="actions">
                                <th mat-header-cell *matHeaderCellDef> </th>
                                <td mat-cell *matCellDef="let k"> 
                                    <button mat-icon-button (click)="editKpi(k)"><mat-icon>edit</mat-icon></button>
                                </td>
                            </ng-container>
                            <tr mat-header-row *matHeaderRowDef="['name', 'target', 'threshold', 'actions']"></tr>
                            <tr mat-row *matRowDef="let row; columns: ['name', 'target', 'threshold', 'actions'];"></tr>
                        </table>
                     </div>
                 </div>
            </mat-tab>
        </mat-tab-group>
    </div>
  `,
    styles: [`
    .analytics-container { padding-top: 1rem; }
    .tab-content { padding: 1.5rem 0; }
    
    .funnel-step {
        background: #3f51b5; color: white; padding: 1rem; margin-bottom: 0.5rem;
        display: flex; justify-content: space-between; align-items: center;
        border-radius: 4px;
    }
    .step-1 { width: 100%; opacity: 1; }
    .step-2 { width: 85%; opacity: 0.9; margin-left: 7.5%; }
    .step-3 { width: 70%; opacity: 0.8; margin-left: 15%; }
    .step-4 { width: 55%; opacity: 0.7; margin-left: 22.5%; background: #4caf50; }

    .kpi-card { text-align: center; padding: 1rem; }
    .kpi-val { font-size: 2.5rem; font-weight: 800; line-height: 1; margin-bottom: 0.5rem; }
    .kpi-lbl { font-size: 0.8rem; text-transform: uppercase; color: #666; letter-spacing: 1px; }
  `]
})
export class AnalyticsManagerComponent implements OnInit {
    kpis: KpiTarget[] = [];
    salesData: any;
    opsData: any;

    constructor(private anaService: AnalyticsService) { }

    ngOnInit() {
        this.anaService.getKpis().subscribe(d => this.kpis = d);
        this.anaService.getSalesDashboard().subscribe(d => this.salesData = d);
        this.anaService.getOperationsDashboard().subscribe(d => this.opsData = d);
    }

    editKpi(kpi: KpiTarget) {
        const newVal = prompt(`Nueva meta para ${kpi.name} (${kpi.unit}):`, kpi.targetValue.toString());
        if (newVal) {
            this.anaService.updateKpi(kpi.id, { targetValue: parseFloat(newVal) }).subscribe(() => {
                this.ngOnInit(); // refresh
            });
        }
    }
}
