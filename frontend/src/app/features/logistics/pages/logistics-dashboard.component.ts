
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
    <div class="dashboard-container">
      <!-- Encyclopedia Header -->
      <header class="dashboard-header">
        <div class="header-left">
          <h1>
             <span class="icon-box blue">
                <mat-icon>explore</mat-icon>
             </span>
            Torre de Control Logístico
          </h1>
          <p>
            Inteligencia logística de última milla, ATP dinámico y gestión de excepciones activo.
          </p>
        </div>
        <div class="header-actions">
          <button class="btn-secondary">
            <mat-icon>history</mat-icon> Historial
          </button>
          <button class="btn-primary">
            <mat-icon>add_task</mat-icon> Nuevo Reclamo
          </button>
        </div>
      </header>

      <!-- KPI Grid -->
      <div class="kpi-grid" *ngIf="kpis">
        
        <!-- KPI 1: OTIF -->
        <div class="kpi-card">
          <div class="kpi-icon-wrapper indigo">
             <mat-icon>verified</mat-icon>
          </div>
          <div class="kpi-content">
             <p class="kpi-label">OTIF (On-Time In-Full)</p>
             <h3 class="kpi-value">{{ kpis.otif.value }}%</h3>
             <div class="progress-track">
                   <div class="progress-fill indigo" [style.width.%]="kpis.otif.value"></div>
             </div>
             <div class="trend-indicator" [class.positive]="kpis.otif.trend! > 0" [class.negative]="kpis.otif.trend! < 0">
                <mat-icon>{{ kpis.otif.trend! > 0 ? 'trending_up' : 'trending_down' }}</mat-icon>
                <span>{{ kpis.otif.trend! > 0 ? '+' : ''}}{{ kpis.otif.trend }}% vs mes anterior</span>
             </div>
          </div>
        </div>

        <!-- KPI 2: Cycle Time -->
        <div class="kpi-card">
          <div class="kpi-icon-wrapper emerald">
             <mat-icon>timer</mat-icon>
          </div>
          <div class="kpi-content">
             <p class="kpi-label">Cycle Time Promedio</p>
             <h3 class="kpi-value">{{ kpis.cycleTime.value }} <span>días</span></h3>
             <div class="trend-indicator positive">
                <mat-icon>trending_down</mat-icon>
                <span>{{ kpis.cycleTime.trend }} días optimizados</span>
             </div>
          </div>
        </div>

        <!-- KPI 3: Excepciones -->
        <div class="kpi-card">
          <div class="kpi-icon-wrapper rose">
             <mat-icon>warning</mat-icon>
          </div>
          <div class="kpi-content">
             <p class="kpi-label">Excepciones Activas</p>
             <h3 class="kpi-value">{{ kpis.exceptions.value }}</h3>
             <div class="trend-indicator negative">
                <span>{{ kpis.exceptions.details }}</span>
             </div>
             <button class="link-btn rose">
                Resolver <mat-icon>arrow_forward</mat-icon>
             </button>
          </div>
        </div>

        <!-- KPI 4: Devoluciones -->
        <div class="kpi-card">
          <div class="kpi-icon-wrapper amber">
             <mat-icon>assignment_return</mat-icon>
          </div>
          <div class="kpi-content">
             <p class="kpi-label">Tasa Devoluciones</p>
             <h3 class="kpi-value">{{ kpis.rma.value }}%</h3>
             <div class="trend-indicator neutral">
                <span>{{ kpis.rma.satisfaction }}% satisfacción cliente</span>
             </div>
          </div>
        </div>
      </div>

      <div class="main-layout">
        
        <!-- Left Column: Order Orchestration & Tracking -->
        <div class="column-primary">
          
          <!-- Tracking Visualizer -->
          <div class="panel">
            <div class="panel-header">
              <h3>
                <mat-icon class="text-blue">local_shipping</mat-icon> Visibilidad de Última Milla
              </h3>
              <div class="pill-filter">
                <button [class.active]="filter === 'all'" (click)="setFilter('all')">Todos</button>
                <button [class.active]="filter === 'transit'" (click)="setFilter('transit')">En Tránsito</button>
                <button [class.active]="filter === 'alerts'" (click)="setFilter('alerts')">Alertas</button>
              </div>
            </div>

            <div class="panel-body">
                <!-- Empty State -->
                <div *ngIf="shipments.length === 0" class="empty-state">
                    <mat-icon>local_shipping</mat-icon>
                    <p>No hay envíos activos con estos filtros.</p>
                </div>

                <!-- Shipment Card -->
                <div *ngFor="let shipment of shipments" class="shipment-card" [class.delayed]="shipment.status === 'RETRASADO'">
                  <div class="shipment-top">
                    <div class="shipment-info">
                      <div class="shipment-icon-box" [class.rose]="shipment.status === 'RETRASADO'">
                        <span>{{ shipment.status === 'RETRASADO' ? '⚠️' : '🚚' }}</span>
                      </div>
                      <div>
                        <h4>{{ shipment.id }}</h4>
                        <p>Cliente: {{ shipment.client }}</p>
                      </div>
                    </div>
                    <div class="shipment-meta">
                      <span class="status-pill" [ngClass]="getBadgeClass(shipment.status)">
                        {{ shipment.status.replace('_', ' ') }}
                      </span>
                      <div class="eta-label" [class.text-rose]="shipment.status === 'RETRASADO'">
                        {{ shipment.status === 'RETRASADO' && shipment.exception ? '⚠ ' + shipment.exception : 'ETA: ' + shipment.eta }}
                      </div>
                    </div>
                  </div>
                  
                  <!-- Alert Box -->
                   <div *ngIf="shipment.alert" class="alert-banner">
                    <mat-icon>info</mat-icon>
                    <p><strong>IA Alert:</strong> {{ shipment.alert }}</p>
                   </div>

                   <button *ngIf="shipment.status === 'RETRASADO'" class="btn-block-danger" (click)="resolveException(shipment.id)">
                     Gestionar Incidencia
                   </button>

                  <!-- Progress Bar -->
                  <div *ngIf="shipment.status !== 'RETRASADO'" class="tracking-progress">
                     <div class="track-bg"></div>
                     <div class="track-fill" [style.width.%]="shipment.progress"></div>
                     
                     <div class="steps-row">
                       <ng-container *ngFor="let step of ['Picking', 'Despacho', 'En Reparto', 'Entregado']; let i = index">
                           <div class="step-item">
                                <div class="step-dot" [class.completed]="(i + 1) * 25 <= shipment.progress"></div>
                                <span class="step-label" [class.active-text]="(i + 1) * 25 <= shipment.progress">{{ step }}</span>
                           </div>
                       </ng-container>
                     </div>
                  </div>
                  
                  <!-- Actions Footer -->
                  <div class="card-actions">
                    <button class="action-btn"><mat-icon>map</mat-icon> Mapa</button>
                    <button class="action-btn"><mat-icon>phone</mat-icon> Contactar</button>
                    <button class="action-btn"><mat-icon>receipt</mat-icon> PoD</button>
                  </div>
                </div>
            </div>
          </div>

          <!-- Reverse Logistics Portal -->
          <div class="promo-card reverse-logistics">
             <div class="bg-icon">
                 <mat-icon>autorenew</mat-icon>
             </div>
             <div class="promo-content">
                <h3>Logística Inversa & RMA</h3>
                <p>
                    Transforma devoluciones en nuevas oportunidades. Gestiona cambios y reparaciones protegiendo el LTV del cliente.
                </p>
                <div class="btn-group">
                    <button class="btn-white">Iniciar Devolución</button>
                    <button class="btn-glass">Portal Autoservicio</button>
                </div>
             </div>
          </div>

        </div>

        <!-- Right Column: ATP & Intelligence -->
        <div class="column-secondary">
            
            <!-- ATP Calculator -->
            <div class="panel">
                <div class="panel-body">
                    <h3 class="panel-title mb-4">
                        <mat-icon class="text-emerald">calculate</mat-icon> Calculadora ATP
                    </h3>
                    <div class="form-group">
                        <label>SKU / Producto</label>
                        <div class="search-input-group">
                             <input type="text" [(ngModel)]="atpSku" (keyup.enter)="calculateATP()" placeholder="Ej: GT-500-MASTIL">
                             <button class="search-btn" (click)="calculateATP()"><mat-icon>search</mat-icon></button>
                        </div>
                    </div>
                    
                    <div class="atp-results" *ngIf="atpResult">
                        <div class="strategy-header">
                            <span>Estrategia</span>
                            <div class="strategy-switch">
                                <button [class.active-pull]="atpStrategy === 'pull'" (click)="setStrategy('pull')">PULL</button>
                                <button [class.active-push]="atpStrategy === 'push'" (click)="setStrategy('push')">PUSH</button>
                            </div>
                        </div>

                        <div class="results-list">
                             <div class="result-row">
                                 <span class="label">On-Hand</span>
                                 <span class="value">{{ atpResult.onHand }}</span>
                             </div>
                              <div class="result-row">
                                 <span class="label">Supply</span>
                                 <span class="value blue">+ {{ atpResult.supply }}</span>
                              </div>
                              <div class="result-row" *ngIf="atpStrategy === 'push'">
                                 <span class="label">Forecast</span>
                                 <span class="value purple">+ {{ atpResult.forecast }}</span>
                              </div>
                              <div class="result-row">
                                 <span class="label">Committed</span>
                                 <span class="value rose">- {{ atpResult.committed }}</span>
                              </div>
                             <div class="divider"></div>
                             <div class="total-row">
                                 <span>ATP Total</span>
                                 <span class="total-number" [class.success]="atpResult.canPromise" [class.error]="!atpResult.canPromise">{{ atpResult.atpTotal }}</span>
                             </div>
                             <p class="status-msg">{{ atpResult.canPromise ? 'Stock suficiente para promesa' : 'Stock Crítico' }}</p>
                        </div>
                    </div>
                    
                    <button class="btn-block-success" [disabled]="!atpResult?.canPromise">
                        Bloquear Stock para Cliente
                    </button>
                </div>
            </div>

            <!-- AI Intelligence Widget -->
            <div class="panel ai-widget">
                <div class="panel-body">
                    <h3 class="panel-title flex-align gap-2 text-blue">
                        <mat-icon>psychology</mat-icon> IA Insights
                    </h3>
                    <div class="insights-container">
                        <div class="insight-card">
                            <span class="insight-label">Oportunidad de Reposición</span>
                            <p>
                                El cliente "Constructora Alpha" agotará stock en 5 días. <strong>Sugerir reorden hoy.</strong>
                            </p>
                        </div>
                         <div class="insight-card">
                            <span class="insight-label">Ruta Optimizada</span>
                            <p>
                                Visita "Obra Centro" antes que "Puerto Norte" para ahorrar 45 min.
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

  getBadgeClass(status: string): string {
    switch (status) {
      case 'EN_RUTA':
        return 'status-in-transit';
      case 'RETRASADO':
        return 'status-delayed';
      case 'ENTREGADO':
        return 'status-delivered';
      default:
        return '';
    }
  }
}
