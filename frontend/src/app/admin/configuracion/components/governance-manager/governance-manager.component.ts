import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatStepperModule } from '@angular/material/stepper';
import { FormsModule } from '@angular/forms';
import { GovernanceService, GovernancePolicy } from '../../../../features/configuration/services/governance.service';

@Component({
    selector: 'app-governance-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatSlideToggleModule,
        MatStepperModule,
        FormsModule
    ],
    template: `
    <div class="governance-container">
        <mat-tab-group>
            <!-- Tab 1: Roadmap Status -->
            <mat-tab label="Hoja de Ruta de Implementación">
                <div class="tab-content" *ngIf="roadmap">
                    <div class="roadmap-summary p-4 bg-blue-50 border border-blue-200 rounded mb-6 flex items-center gap-4">
                        <div class="status-circle" [class.good]="roadmap.overallHealth === 'GOOD'"></div>
                        <div>
                            <h3 class="m-0 font-bold text-blue-900">Estado General del Proyecto: {{ roadmap.overallHealth }}</h3>
                            <p class="text-sm text-blue-700">La implementación avanza según lo planeado. Fase 2 en curso.</p>
                        </div>
                    </div>

                    <mat-stepper orientation="vertical" [linear]="true">
                        <mat-step state="done" [completed]="true">
                            <ng-template matStepLabel>Fase 1: Digitalización & Costeo Base ({{ roadmap.phase1.progress }}%)</ng-template>
                            <p>Base de Datos Maestra de Grúas completa. Costeo Estándar configurado.</p>
                        </mat-step>
                        <mat-step state="edit" [completed]="false">
                            <ng-template matStepLabel>Fase 2: Integración Logística ERP ({{ roadmap.phase2.progress }}%)</ng-template>
                            <p>Sincronización de stock y tarifas en proceso. Conectores SAP activos.</p>
                        </mat-step>
                         <mat-step state="number">
                            <ng-template matStepLabel>Fase 3: Optimización Comercial & AI ({{ roadmap.phase3.progress }}%)</ng-template>
                            <p>Pendiente. Requiere completar Fase 2 para datos fiables.</p>
                        </mat-step>
                    </mat-stepper>
                </div>
            </mat-tab>

            <!-- Tab 2: Change Governance -->
            <mat-tab label="Gobernanza de Cambios (Workflow)">
                <div class="tab-content">
                    <p class="text-gray-500 mb-4 text-sm">Configure qué acciones requieren aprobación explícita antes de aplicarse.</p>
                    <div class="grid grid-cols-1 gap-4">
                        <mat-card *ngFor="let policy of policies" class="policy-card">
                            <div class="flex justify-between items-center p-3">
                                <div>
                                    <div class="font-bold">{{ policy.actionName }}</div>
                                    <div class="text-xs text-gray-500">Aprobador: {{ policy.approverRole }}</div>
                                </div>
                                <mat-slide-toggle [(ngModel)]="policy.requiresApproval" (change)="updatePolicy(policy)" color="warn">
                                    Requerir Aprobación
                                </mat-slide-toggle>
                            </div>
                        </mat-card>
                    </div>
                </div>
            </mat-tab>

            <!-- Tab 3: Audit Logs -->
            <mat-tab label="Trazabilidad y Auditoría">
                 <div class="tab-content">
                     <div class="mat-elevation-z2 rounded overflow-hidden">
                        <table mat-table [dataSource]="auditLogs" class="w-full">
                             <ng-container matColumnDef="time">
                                <th mat-header-cell *matHeaderCellDef> Fecha/Hora </th>
                                <td mat-cell *matCellDef="let log" class="text-xs text-gray-500"> {{ log.timestamp | date:'medium' }} </td>
                            </ng-container>
                            <ng-container matColumnDef="user">
                                <th mat-header-cell *matHeaderCellDef> Usuario </th>
                                <td mat-cell *matCellDef="let log" class="font-medium"> {{ log.user }} </td>
                            </ng-container>
                            <ng-container matColumnDef="action">
                                <th mat-header-cell *matHeaderCellDef> Acción </th>
                                <td mat-cell *matCellDef="let log"> <span class="badge">{{ log.action }}</span> </td>
                            </ng-container>
                             <ng-container matColumnDef="details">
                                <th mat-header-cell *matHeaderCellDef> Detalle </th>
                                <td mat-cell *matCellDef="let log" class="text-sm"> {{ log.details }} </td>
                            </ng-container>

                             <tr mat-header-row *matHeaderRowDef="['time', 'user', 'action', 'details']"></tr>
                            <tr mat-row *matRowDef="let row; columns: ['time', 'user', 'action', 'details'];"></tr>
                        </table>
                     </div>
                 </div>
            </mat-tab>
        </mat-tab-group>
    </div>
  `,
    styles: [`
    .governance-container { padding-top: 1rem; }
    .tab-content { padding: 1.5rem 0; }
    
    .status-circle { width: 20px; height: 20px; border-radius: 50%; background: #ccc; }
    .status-circle.good { background: #4caf50; box-shadow: 0 0 10px #4caf50; }

    .badge { background: #eee; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; }
    .policy-card { border-left: 4px solid #ff9800; }
  `]
})
export class GovernanceManagerComponent implements OnInit {
    policies: GovernancePolicy[] = [];
    auditLogs: any[] = [];
    roadmap: any;

    constructor(private govService: GovernanceService) { }

    ngOnInit() {
        this.govService.getPolicies().subscribe(d => this.policies = d);
        this.govService.getAuditLogs().subscribe(d => this.auditLogs = d);
        this.govService.getRoadmap().subscribe(d => this.roadmap = d);
    }

    updatePolicy(policy: GovernancePolicy) {
        this.govService.updatePolicy(policy.id, { requiresApproval: policy.requiresApproval }).subscribe();
    }
}
