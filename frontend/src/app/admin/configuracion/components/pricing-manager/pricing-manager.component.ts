import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { PricingService, CostDefinition, TariffRule, CostType, CostMethodology } from '../../../../features/configuration/services/pricing.service';

@Component({
    selector: 'app-pricing-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatInputModule,
        MatSelectModule,
        MatFormFieldModule,
        FormsModule
    ],
    template: `
    <div class="pricing-container">
        <mat-tab-group>
            <!-- Tab 1: Operational Costs Structure -->
            <mat-tab label="Estructura de Costos Operacionales">
                <div class="tab-content">
                    <div class="flex justify-between items-center mb-4">
                        <p class="text-sm text-gray-600">Defina los costos base para el cálculo de rentabilidad.</p>
                        <button mat-raised-button color="primary" (click)="openCostEditor()">
                            <mat-icon>add</mat-icon> Nuevo Ítem de Costo
                        </button>
                    </div>

                    <div class="mat-elevation-z2 rounded overflow-hidden">
                        <table mat-table [dataSource]="costs" class="w-full">
                            
                            <ng-container matColumnDef="name">
                                <th mat-header-cell *matHeaderCellDef> Ítem de Costo </th>
                                <td mat-cell *matCellDef="let cost"> 
                                    <div class="font-medium">{{ cost.name }}</div>
                                    <div class="text-xs text-gray-500">{{ cost.description }}</div>
                                </td>
                            </ng-container>

                            <ng-container matColumnDef="type">
                                <th mat-header-cell *matHeaderCellDef> Tipo </th>
                                <td mat-cell *matCellDef="let cost">
                                    <span class="badge" [ngClass]="cost.type">{{ cost.type }}</span>
                                </td>
                            </ng-container>

                            <ng-container matColumnDef="value">
                                <th mat-header-cell *matHeaderCellDef> Valor Estándar </th>
                                <td mat-cell *matCellDef="let cost">
                                    <span class="font-mono text-blue-800">{{ cost.value | number:'1.2-2' }}</span> 
                                    <span class="text-xs text-gray-500 ml-1">{{ cost.unit }}</span>
                                </td>
                            </ng-container>

                            <ng-container matColumnDef="methodology">
                                <th mat-header-cell *matHeaderCellDef> Metodología </th>
                                <td mat-cell *matCellDef="let cost"> {{ cost.methodology }} </td>
                            </ng-container>

                            <ng-container matColumnDef="actions">
                                <th mat-header-cell *matHeaderCellDef> </th>
                                <td mat-cell *matCellDef="let cost">
                                    <button mat-icon-button (click)="openCostEditor(cost)">
                                        <mat-icon>edit</mat-icon>
                                    </button>
                                </td>
                            </ng-container>

                            <tr mat-header-row *matHeaderRowDef="displayedColumnsCosts"></tr>
                            <tr mat-row *matRowDef="let row; columns: displayedColumnsCosts;"></tr>
                        </table>
                    </div>

                    <!-- Simple Inline Editor used as quick modal replacement -->
                    <div *ngIf="editingCost" class="editor-overlay">
                        <mat-card class="editor-card">
                            <mat-card-header>
                                <mat-card-title>{{ currentCost.id ? 'Editar' : 'Nuevo' }} Costo</mat-card-title>
                            </mat-card-header>
                            <mat-card-content class="pt-4 grid grid-cols-2 gap-4">
                                <mat-form-field>
                                    <mat-label>Nombre</mat-label>
                                    <input matInput [(ngModel)]="currentCost.name">
                                </mat-form-field>
                                <mat-form-field>
                                    <mat-label>Tipo</mat-label>
                                    <mat-select [(ngModel)]="currentCost.type">
                                        <mat-option value="FIXED">Fijo (Posesión)</mat-option>
                                        <mat-option value="VARIABLE">Variable (Operación)</mat-option>
                                    </mat-select>
                                </mat-form-field>
                                <mat-form-field>
                                    <mat-label>Valor</mat-label>
                                    <input matInput type="number" [(ngModel)]="currentCost.value">
                                </mat-form-field>
                                <mat-form-field>
                                    <mat-label>Unidad</mat-label>
                                    <input matInput [(ngModel)]="currentCost.unit" placeholder="Ej: CLP/Hora">
                                </mat-form-field>
                                <mat-form-field>
                                    <mat-label>Metodología</mat-label>
                                    <mat-select [(ngModel)]="currentCost.methodology">
                                        <mat-option value="STANDARD">Costo Estándar</mat-option>
                                        <mat-option value="DIRECT">Costo Directo</mat-option>
                                        <mat-option value="ABC">Basado en Actividad</mat-option>
                                    </mat-select>
                                </mat-form-field>
                            </mat-card-content>
                            <mat-card-actions align="end">
                                <button mat-button (click)="editingCost = false">Cancelar</button>
                                <button mat-raised-button color="primary" (click)="saveCost()">Guardar</button>
                            </mat-card-actions>
                        </mat-card>
                    </div>

                </div>
            </mat-tab>

            <!-- Tab 2: Tariffs & Logistics -->
            <mat-tab label="Tarifas y Reglas Logísticas">
                <div class="tab-content">
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Duration Rules -->
                         <mat-card>
                            <mat-card-header>
                                <mat-card-title>Ajustes por Duración (Descuentos)</mat-card-title>
                            </mat-card-header>
                            <mat-card-content>
                                <table class="w-full text-sm">
                                    <thead><tr class="text-left border-b"><th class="py-2">Rango (Meses)</th><th>Factor</th></tr></thead>
                                    <tbody>
                                        <tr *ngFor="let rule of tariffs">
                                            <td class="py-2">{{ rule.min_value }} - {{ rule.max_value || '∞' }}</td>
                                            <td class="font-mono">{{ rule.factor }} ({{ (1 - rule.factor) * 100 }}% Dcto)</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </mat-card-content>
                        </mat-card>

                        <!-- Logistic Calc Simulator -->
                        <mat-card class="bg-blue-50">
                            <mat-card-header>
                                <mat-card-title>Simulador de Precios</mat-card-title>
                            </mat-card-header>
                            <mat-card-content class="pt-4">
                                <div class="grid grid-cols-2 gap-2 mb-4">
                                    <mat-form-field class="w-full text-sm">
                                        <mat-label>Precio Base Mensual</mat-label>
                                        <input matInput type="number" [(ngModel)]="simParams.basePrice">
                                    </mat-form-field>
                                    <mat-form-field class="w-full text-sm">
                                        <mat-label>Duración (Meses)</mat-label>
                                        <input matInput type="number" [(ngModel)]="simParams.durationMonths">
                                    </mat-form-field>
                                     <mat-form-field class="w-full text-sm col-span-2">
                                        <mat-label>Distancia Logística (Km)</mat-label>
                                        <input matInput type="number" [(ngModel)]="simParams.distanceKm">
                                    </mat-form-field>
                                </div>
                                <button mat-raised-button color="accent" class="w-full" (click)="runSimulation()">
                                    <mat-icon>calculate</mat-icon> Calcular Precio Final
                                </button>
                                
                                <div *ngIf="simResult" class="mt-4 p-3 bg-white rounded border border-blue-200">
                                    <div class="text-lg font-bold text-blue-900 border-b pb-2 mb-2">
                                        Total: {{ simResult.finalPrice | currency }}
                                    </div>
                                    <ul class="text-xs text-gray-600 list-disc pl-4">
                                        <li *ngFor="let log of simResult.breakdown">{{ log }}</li>
                                    </ul>
                                </div>
                            </mat-card-content>
                        </mat-card>
                    </div>

                </div>
            </mat-tab>
            
            <!-- Tab 3: Risk Management (Placeholder for now) -->
            <mat-tab label="Riesgo Operacional (OEE/MTTR)">
                 <div class="tab-content text-center text-gray-500 py-8">
                     <mat-icon class="text-6xl mb-4">analytics</mat-icon>
                     <p>La integración con métricas de MTTR y OEE para ajuste dinámico de costos estará disponible próximamente.</p>
                 </div>
            </mat-tab>

        </mat-tab-group>
    </div>
  `,
    styles: [`
    .pricing-container { padding-top: 1rem; }
    .tab-content { padding: 1.5rem 0; }
    
    .badge {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 0.75rem;
        font-weight: 500;
    }
    .badge.FIXED { background: #e0f2fe; color: #0369a1; }
    .badge.VARIABLE { background: #fef3c7; color: #b45309; }

    .editor-overlay {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }
    .editor-card {
        min-width: 500px;
        max-width: 90%;
    }
  `]
})
export class PricingManagerComponent implements OnInit {
    costs: CostDefinition[] = [];
    tariffs: TariffRule[] = [];
    displayedColumnsCosts: string[] = ['name', 'type', 'value', 'methodology', 'actions'];

    editingCost = false;
    currentCost: Partial<CostDefinition> = {};

    // Simul params
    simParams = { basePrice: 4500000, durationMonths: 12, distanceKm: 150 };
    simResult: any = null;

    constructor(private pricingService: PricingService) { }

    ngOnInit() {
        this.loadCosts();
        this.loadTariffs();
    }

    loadCosts() {
        this.pricingService.getCosts().subscribe(data => this.costs = data);
    }

    loadTariffs() {
        this.pricingService.getTariffs().subscribe(data => this.tariffs = data);
    }

    openCostEditor(cost?: CostDefinition) {
        this.currentCost = cost ? { ...cost } : { type: CostType.FIXED, methodology: CostMethodology.STANDARD };
        this.editingCost = true;
    }

    saveCost() {
        this.pricingService.saveCost(this.currentCost).subscribe(() => {
            this.editingCost = false;
            this.loadCosts();
        });
    }

    runSimulation() {
        this.pricingService.simulate(this.simParams).subscribe(res => this.simResult = res);
    }
}
