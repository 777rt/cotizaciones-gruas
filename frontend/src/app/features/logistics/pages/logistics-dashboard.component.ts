
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { LogisticsService, KPIResponse, Shipment, ATPResponse } from '../services/logistics.service';

@Component({
  selector: 'app-logistics-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatTabsModule,
    MatChipsModule
  ],
  template: `
    <div class="logistics-container fade-in">
      <!-- Encyclopedia Header -->
      <header class="header-section">
        <div class="header-content">
          <h1>
            <mat-icon>explore</mat-icon>
            Torre de Control Logístico
          </h1>
          <p>
            Sistema de Inteligencia Logística para Equipos Comerciales. 
            Visibilidad de última milla, ATP dinámico y gestión de excepciones sin dependencias de ERP.
          </p>
        </div>
        <div class="header-actions">
          <button mat-stroked-button color="primary">
            <mat-icon>history</mat-icon> Historial
          </button>
          <button mat-flat-button color="primary">
            <mat-icon>add_task</mat-icon> Nuevo Reclamo
          </button>
        </div>
      </header>

      <!-- KPI Grid -->
      <div class="kpi-grid" *ngIf="kpis">
        <!-- KPI 1: OTIF -->
        <div class="kpi-card">
          <div class="kpi-icon-bg"><mat-icon>verified</mat-icon></div>
          <div class="kpi-title">OTIF (On-Time In-Full)</div>
          <div class="kpi-value-container">
            <span class="kpi-value">{{ kpis.otif.value }}%</span>
            <span class="trend-badge" [ngClass]="{'positive': kpis.otif.trend! > 0, 'negative': kpis.otif.trend! < 0}">
              <mat-icon>{{ kpis.otif.trend! > 0 ? 'trending_up' : 'trending_down' }}</mat-icon> 
              {{ kpis.otif.trend! > 0 ? '+' : ''}}{{ kpis.otif.trend }}%
            </span>
          </div>
          <div class="progress-container">
            <div class="progress-bar" [style.width.%]="kpis.otif.value"></div>
          </div>
          <div class="kpi-footer">Target: >{{ kpis.otif.target }}% (Excelencia Operativa)</div>
        </div>

        <!-- KPI 2: Cycle Time -->
        <div class="kpi-card">
          <div class="kpi-title">Cycle Time Promedio</div>
          <div class="kpi-value-container">
            <span class="kpi-value">{{ kpis.cycleTime.value }}</span>
            <span class="kpi-unit">{{ kpis.cycleTime.unit }}</span>
          </div>
           <span class="trend-badge positive">{{ kpis.cycleTime.trend }} días vs mes anterior</span>
        </div>

        <!-- KPI 3: Excepciones -->
        <div class="kpi-card">
          <div class="kpi-title">Excepciones Activas</div>
          <div class="kpi-value-container">
            <span class="kpi-value text-rose">{{ kpis.exceptions.value }}</span>
            <span class="kpi-unit">pedidos</span>
          </div>
          <div class="kpi-footer text-rose">{{ kpis.exceptions.details }}</div>
          <button class="action-link mt-2 text-rose">
            Resolver Ahora <mat-icon>arrow_forward</mat-icon>
          </button>
        </div>

        <!-- KPI 4: Devoluciones -->
        <div class="kpi-card">
          <div class="kpi-title">Devoluciones (RMA)</div>
          <div class="kpi-value-container">
            <span class="kpi-value">{{ kpis.rma.value }}%</span>
            <span class="kpi-unit">tasa global</span>
          </div>
          <div class="kpi-footer">{{ kpis.rma.satisfaction }}% Clientes Satisfechos</div>
        </div>
      </div>

      <div class="main-grid">
        
        <!-- Left Column: Order Orchestration & Tracking -->
        <div class="left-column">
          
          <!-- Tracking Visualizer -->
          <div class="panel">
            <div class="panel-header">
              <h3>
                <mat-icon class="text-blue">local_shipping</mat-icon> Visibilidad de Última Milla (En Vivo)
              </h3>
              <mat-chip-listbox>
                <mat-chip-option [selected]="filter === 'all'" (click)="setFilter('all')">Todos</mat-chip-option>
                <mat-chip-option [selected]="filter === 'transit'" (click)="setFilter('transit')" color="primary">En Tránsito</mat-chip-option>
                <mat-chip-option [selected]="filter === 'alerts'" (click)="setFilter('alerts')" color="warn">Alertas</mat-chip-option>
              </mat-chip-listbox>
            </div>

            <div class="panel-body">
              <div class="shipment-list">
                <!-- Data Driven Shipments -->
                <div *ngFor="let shipment of shipments" class="shipment-item" [ngClass]="{'warning-item': shipment.status === 'RETRASADO'}">
                  <div class="shipment-header">
                    <div class="shipment-info">
                      <div class="shipment-icon" [ngClass]="{'text-red': shipment.status === 'RETRASADO'}">
                        {{ shipment.status === 'RETRASADO' ? '⚠️' : '🚚' }}
                      </div>
                      <div class="shipment-details">
                        <h4>{{ shipment.id }}</h4>
                        <p>Cliente: {{ shipment.client }}</p>
                      </div>
                    </div>
                    <div class="shipment-status">
                      <span class="status-badge" 
                        [ngClass]="{
                            'status-in-transit': shipment.status === 'EN_RUTA',
                            'status-delayed': shipment.status === 'RETRASADO',
                            'status-delivered': shipment.status === 'ENTREGADO'
                        }">
                        {{ shipment.status.replace('_', ' ') }}
                      </span>
                      <div class="eta-text" [ngClass]="{'text-red font-bold': shipment.status === 'RETRASADO'}">
                        {{ shipment.status === 'RETRASADO' && shipment.exception ? 'Excepción: ' + shipment.exception : 'ETA: ' + shipment.eta }}
                      </div>
                    </div>
                  </div>
                  
                  <!-- Alert Box if Delayed -->
                   <div *ngIf="shipment.alert" class="alert-box">
                    <mat-icon class="text-red">info</mat-icon>
                    <p class="alert-text"><strong>IA Alert:</strong> {{ shipment.alert }}</p>
                   </div>
                   <button *ngIf="shipment.status === 'RETRASADO'" mat-button color="warn" class="w-full" (click)="resolveException(shipment.id)">
                     Gestionar Incidencia
                   </button>

                  <!-- Progress for Non-Delayed (Simple view) -->
                  <div *ngIf="shipment.status !== 'RETRASADO'" class="timeline-track">
                     <div class="track-line-bg"></div>
                     <div class="track-line-fill" [style.width.%]="shipment.progress"></div>
                     
                     <div class="milestones">
                       <div class="milestone" [class.active]="shipment.progress >= 25">
                         <div class="dot"></div>
                         <span>Picking</span>
                       </div>
                       <div class="milestone" [class.active]="shipment.progress >= 50">
                         <div class="dot"></div>
                         <span>Despacho</span>
                       </div>
                       <div class="milestone" [class.active]="shipment.progress >= 75" [class.current]="shipment.progress >= 75 && shipment.progress < 100">
                         <div class="dot"></div>
                         <span>En Reparto</span>
                       </div>
                       <div class="milestone" [class.active]="shipment.progress === 100">
                          <div class="dot"></div>
                          <span>Entregado</span>
                       </div>
                     </div>
                  </div>
                  
                  <!-- Actions -->
                  <div class="shipment-actions">
                    <button class="action-link">
                      <mat-icon>map</mat-icon> Ver en Mapa
                    </button>
                    <button class="action-link">
                      <mat-icon>phone</mat-icon> Contactar Conductor
                    </button>
                    <button class="action-link">
                      <mat-icon>receipt</mat-icon> Test de Entrega (PoD)
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <!-- Reverse Logistics Portal -->
          <div class="panel reverse-logistics-card">
             <div class="reverse-bg-icon">
                 <mat-icon>autorenew</mat-icon>
             </div>
             <div class="panel-body reverse-content">
                <h3>Logística Inversa & RMA</h3>
                <p>
                    Transforma devoluciones en nuevas oportunidades. Gestiona cambios y reparaciones protegiendo el LTV del cliente.
                </p>
                <div class="marketing-buttons">
                    <button class="btn-white">Iniciar Devolución</button>
                    <button class="btn-glass">Ver Portal de Autoservicio</button>
                </div>
             </div>
          </div>

        </div>

        <!-- Right Column: ATP & Intelligence -->
        <div class="right-column">
            
            <!-- ATP Calculator -->
            <div class="panel">
                <div class="panel-body">
                    <h3 class="panel-title mb-4">
                        <mat-icon class="text-green">calculate</mat-icon> Calculadora ATP
                    </h3>
                    <div class="input-group">
                        <label class="input-label">SKU / Producto</label>
                        <div class="search-box">
                             <input type="text" [(ngModel)]="atpSku" (keyup.enter)="calculateATP()" placeholder="Ej: GT-500-MASTIL">
                             <button class="icon-btn" (click)="calculateATP()"><mat-icon>search</mat-icon></button>
                        </div>
                    </div>
                    
                    <div class="calc-display" *ngIf="atpResult">
                        <div class="strategy-toggle">
                            <span class="label">Estrategia</span>
                            <div class="toggle-group">
                                <button class="toggle-btn" [class.active]="atpStrategy === 'pull'" (click)="setStrategy('pull')">Pull (Real)</button>
                                <button class="toggle-btn" [class.active]="atpStrategy === 'push'" (click)="setStrategy('push')">Push (Forecast)</button>
                            </div>
                        </div>

                        <div class="calc-rows">
                             <div class="calc-row">
                                 <span class="label">On-Hand (Almacén)</span>
                                 <span class="val">{{ atpResult.onHand }} un.</span>
                             </div>
                              <div class="calc-row">
                                 <span class="label">Supply (En Tránsito)</span>
                                 <span class="val text-blue">+ {{ atpResult.supply }} un.</span>
                              </div>
                              <div class="calc-row" *ngIf="atpStrategy === 'push'">
                                 <span class="label">Forecast (Producción)</span>
                                 <span class="val text-purple-600">+ {{ atpResult.forecast }} un.</span>
                              </div>
                              <div class="calc-row">
                                 <span class="label">Committed (Reservado)</span>
                                 <span class="val text-red">- {{ atpResult.committed }} un.</span>
                              </div>
                             <div class="divider-line"></div>
                             <div class="total-row">
                                 <span class="total-label">ATP Total</span>
                                 <span class="total-val" [ngClass]="{'text-red': !atpResult.canPromise}">{{ atpResult.atpTotal }} un.</span>
                             </div>
                             <p class="text-muted text-xs text-center mt-2">{{ atpResult.canPromise ? 'Disponible para promesa inmediata' : 'Stock Insuficiente' }}</p>
                        </div>
                    </div>
                    
                    <button class="block-btn" [disabled]="!atpResult?.canPromise" [class.opacity-50]="!atpResult?.canPromise">
                        Bloquear Stock para Cliente
                    </button>
                </div>
            </div>

            <!-- AI Intelligence Widget -->
            <div class="panel ai-card">
                <div class="panel-body">
                    <h3 class="ai-header flex items-center gap-2">
                        <mat-icon>psychology</mat-icon> IA Insights
                    </h3>
                    <div class="insights-list">
                        <div class="insight-item">
                            <span class="insight-title">Oportunidad de Reposición</span>
                            <p class="insight-text">
                                El cliente "Constructora Alpha" agotará su stock de Grúas en 5 días basado en su consumo histórico. <strong>Sugerir reorden hoy.</strong>
                            </p>
                        </div>
                         <div class="insight-item">
                            <span class="insight-title">Ruta Optimizada</span>
                            <p class="insight-text">
                                Tus visitas de mañana pueden optimizarse ahorrando 45 min si visitas "Obra Centro" antes que "Puerto Norte".
                            </p>
                        </div>
                    </div>
                </div>
            </div>

        </div>
      </div>
    </div>
  `,
  styleUrls: ['./logistics-dashboard.component.css']
})
export class LogisticsDashboardComponent implements OnInit {
  kpis: KPIResponse | null = null;
  shipments: Shipment[] = [];
  filter: string = 'all';

  // ATP State
  atpSku: string = 'GT-500-MASTIL';
  atpStrategy: 'push' | 'pull' = 'pull';
  atpResult: ATPResponse | null = null;

  constructor(private logisticsService: LogisticsService) { }

  ngOnInit() {
    this.loadData();
    this.calculateATP(); // Initial load
  }

  loadData() {
    this.logisticsService.getKPIs().subscribe(data => this.kpis = data);
    this.loadShipments();
  }

  loadShipments() {
    this.logisticsService.getShipments(this.filter).subscribe(data => this.shipments = data);
  }

  setFilter(filter: string) {
    this.filter = filter;
    this.loadShipments();
  }

  calculateATP() {
    this.logisticsService.calculateATP(this.atpSku, this.atpStrategy).subscribe(data => {
      this.atpResult = data;
    });
  }

  setStrategy(strategy: 'push' | 'pull') {
    this.atpStrategy = strategy;
    this.calculateATP();
  }

  resolveException(id: string) {
    this.logisticsService.resolveException(id).subscribe(() => {
      // Refresh list
      this.loadShipments();
      // Update KPI (mock update for UX)
      if (this.kpis) {
        this.kpis.exceptions.value -= 1;
      }
    });
  }
}
