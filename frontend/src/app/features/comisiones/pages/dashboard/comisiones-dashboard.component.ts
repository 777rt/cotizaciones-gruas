import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComisionesService, ComisionSummary } from '../../services/comisiones.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-comisiones-dashboard',
    standalone: true,
    imports: [CommonModule, MatIconModule, FormsModule],
    template: `
    <div class="comisiones-container">
        <header class="page-header">
            <h1>💰 Mis Comisiones</h1>
            <p>Transparencia total sobre tu rendimiento y ganancias</p>
        </header>

        <!-- 1. KPI Cards -->
        <section class="kpi-grid" *ngIf="summary">
            <div class="kpi-card highlight">
                <div class="icon-wrapper money">
                    <mat-icon>attach_money</mat-icon>
                </div>
                <div class="kpi-content">
                    <h3>Ganado este Mes</h3>
                    <p class="value">{{ summary.acumuladas | currency:'CLP':'symbol-narrow':'1.0-0' }}</p>
                    <small>Cierres Aprobados</small>
                </div>
            </div>

            <div class="kpi-card">
                <div class="icon-wrapper pending">
                    <mat-icon>hourglass_empty</mat-icon>
                </div>
                <div class="kpi-content">
                    <h3>Por Cobrar</h3>
                    <p class="value">{{ summary.pendientes | currency:'CLP':'symbol-narrow':'1.0-0' }}</p>
                    <small>Esperando pago cliente</small>
                </div>
            </div>

            <div class="kpi-card goal-card">
                <div class="kpi-content full-width">
                    <div class="goal-header">
                        <h3>Meta Mensual</h3>
                        <span>{{ summary.progreso_meta | number:'1.0-0' }}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" [style.width.%]="summary.progreso_meta"></div>
                    </div>
                    <small>Faltan {{ (summary.meta - summary.acumuladas) | currency:'CLP':'symbol-narrow':'1.0-0' }} para el 100%</small>
                </div>
            </div>
        </section>

        <!-- 3. Calculadora Rápida -->
        <section class="calculator-section">
            <div class="calc-card">
                <h3>🧮 Simulador de Ganancia</h3>
                <div class="calc-inputs">
                    <div class="input-group">
                        <label>Monto Neto Negocio</label>
                        <input type="number" [(ngModel)]="simMonto" placeholder="Ej: 5.000.000">
                    </div>
                    <div class="input-group">
                        <label>Tipo Operación</label>
                        <select [(ngModel)]="simTipo">
                            <option value="Arriendo Mensual">Arriendo Mensual (2%)</option>
                            <option value="Montaje/Desmontaje">Montaje (3%)</option>
                            <option value="Servicio Técnico">Servicio Técnico (5%)</option>
                        </select>
                    </div>
                    <button class="btn-calculate" (click)="calculateSim()">Simular</button>
                </div>
                <div class="calc-result" *ngIf="simResult !== null">
                    <span>Comisión Estimada:</span>
                    <strong>{{ simResult | currency:'CLP':'symbol-narrow':'1.0-0' }}</strong>
                </div>
            </div>
        </section>

        <!-- 2. Tabla Detalle -->
        <section class="table-section">
            <div class="section-header">
                <h2>Detalle de Operaciones</h2>
                <div class="actions">
                    <button class="btn-outline">
                        <mat-icon>download</mat-icon> Exportar PDF
                    </button>
                </div>
            </div>

            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>N° Cotización</th>
                            <th>Proyecto / Obra</th>
                            <th>Tipo</th>
                            <th>Monto Base</th>
                            <th>%</th>
                            <th>Comisión</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr *ngFor="let com of comisiones">
                            <td>{{ com.fecha_generacion | date:'dd/MM/yyyy' }}</td>
                            <td>
                                <a href="javascript:void(0)" class="link-cot">{{ com.cotizacion?.codigo || 'N/A' }}</a>
                            </td>
                            <td>{{ com.cuenta?.nombreProyecto || 'N/A' }}</td>
                            <td>{{ com.tipo_operacion }}</td>
                            <td>{{ com.monto_base | currency:'CLP':'symbol-narrow':'1.0-0' }}</td>
                            <td>{{ com.porcentaje_comision }}%</td>
                            <td class="font-bold">{{ com.monto_comision | currency:'CLP':'symbol-narrow':'1.0-0' }}</td>
                            <td>
                                <span class="status-badge" [ngClass]="com.estado_pago">
                                    {{ com.estado_pago | titlecase }}
                                </span>
                            </td>
                            <td>
                                <button class="btn-icon" title="Reportar Incidencia">⚠️</button>
                            </td>
                        </tr>
                        <tr *ngIf="comisiones.length === 0">
                            <td colspan="9" class="text-center">No hay comisiones registradas este periodo.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
    `,
    styles: [`
        .comisiones-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
        
        /* KPI Grid */
        .kpi-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 24px;
            margin-bottom: 32px;
        }
        .kpi-card {
            background: white;
            padding: 24px;
            border-radius: 16px;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
            display: flex;
            align-items: center;
            gap: 20px;
            border: 1px solid #f1f5f9;
        }
        .kpi-card.highlight { border-left: 5px solid #10b981; }
        
        .icon-wrapper {
            width: 50px; height: 50px;
            border-radius: 12px;
            display: flex; align-items: center; justify-content: center;
        }
        .icon-wrapper.money { background: #d1fae5; color: #059669; }
        .icon-wrapper.pending { background: #fef3c7; color: #d97706; }
        
        .kpi-content h3 { margin: 0; font-size: 14px; color: #64748b; font-weight: 500; }
        .kpi-content .value { margin: 4px 0; font-size: 24px; font-weight: 700; color: #1e293b; }
        
        .goal-card .full-width { width: 100%; }
        .goal-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .progress-bar {
            height: 10px; background: #e2e8f0; border-radius: 5px; overflow: hidden; margin-bottom: 8px;
        }
        .progress-fill { height: 100%; background: #3b82f6; border-radius: 5px; transition: width 0.5s ease; }
        
        /* Calculator */
        .calculator-section { margin-bottom: 32px; }
        .calc-card {
            background: linear-gradient(135deg, #1e293b, #334155);
            color: white;
            padding: 20px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 20px;
        }
        .calc-card h3 { margin: 0; font-size: 18px; }
        .calc-inputs { display: flex; gap: 16px; align-items: flex-end; flex-wrap: wrap; }
        .input-group { display: flex; flex-direction: column; gap: 6px; }
        .input-group label { font-size: 12px; opacity: 0.8; }
        .input-group input, .input-group select {
            padding: 8px 12px; border-radius: 6px; border: none; font-size: 14px; color: #334155;
        }
        .btn-calculate {
            background: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 6px;
            cursor: pointer; font-weight: 600;
        }
        .calc-result {
            background: rgba(255,255,255,0.1); padding: 10px 20px; border-radius: 8px;
            display: flex; flex-direction: column; align-items: flex-end;
        }
        .calc-result span { font-size: 12px; opacity: 0.8; }
        .calc-result strong { font-size: 20px; color: #60a5fa; }

        /* Table */
        .table-section { background: white; border-radius: 16px; border: 1px solid #e2e8f0; padding: 24px; }
        .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .table-responsive { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; min-width: 900px; }
        th { text-align: left; padding: 12px 16px; color: #64748b; font-size: 12px; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
        td { padding: 16px; border-bottom: 1px solid #f1f5f9; color: #334155; font-size: 14px; }
        .font-bold { font-weight: 600; }
        .link-cot { color: #2563eb; text-decoration: none; font-weight: 500; }
        .link-cot:hover { text-decoration: underline; }
        
        .status-badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        .status-badge.calculada { background: #f1f5f9; color: #64748b; }
        .status-badge.aprobada { background: #dbf4ff; color: #0369a1; }
        .status-badge.lista_pago { background: #d1fae5; color: #047857; }
        .status-badge.pagada { background: #166534; color: white; }
        .status-badge.anulada { background: #fee2e2; color: #991b1b; }
        
        .btn-icon { background: none; border: none; cursor: pointer; font-size: 16px; opacity: 0.6; transition: opacity 0.2s; }
        .btn-icon:hover { opacity: 1; transform: scale(1.1); }
        .btn-outline { background: white; border: 1px solid #cbd5e1; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; color: #475569; }
    `]
})
export class ComisionesDashboardComponent implements OnInit {
    summary: ComisionSummary | null = null;
    comisiones: any[] = [];

    // Simulator
    simMonto: number = 0;
    simTipo: string = 'Arriendo Mensual';
    simResult: number | null = null;

    constructor(private comisionesService: ComisionesService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        this.comisionesService.getSummary().subscribe(res => {
            this.summary = res;
        });

        this.comisionesService.findAll().subscribe(res => {
            this.comisiones = res;
        });
    }

    calculateSim(): void {
        this.comisionesService.calculateProjection(this.simMonto, this.simTipo)
            .subscribe(res => {
                this.simResult = res.comision_estimada;
            });
    }
}
