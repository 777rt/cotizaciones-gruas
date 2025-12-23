
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-inventory-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="dashboard-container">
        <header class="dashboard-header">
            <h1>Panel de Control de Inventario</h1>
            <p>Visión global de activos, alertas de disponibilidad y métricas operativas SAP S/4HANA Ready.</p>
        </header>

        <!-- KPI Grid -->
        <div class="kpi-grid">
            <!-- KPI Card 1: Total Activos -->
            <div class="kpi-card">
                <div class="kpi-icon-box bg-indigo">
                    <span class="material-icons">inventory_2</span>
                </div>
                <div>
                    <p class="kpi-title">Total Activos</p>
                    <h3 class="kpi-value">142</h3>
                    <div class="trend-row positive">
                        <span class="material-icons">trending_up</span>
                        <span>+3 este mes</span>
                    </div>
                </div>
            </div>

            <!-- KPI Card 2: Disponibles -->
            <div class="kpi-card">
                <div class="kpi-icon-box bg-emerald">
                    <span class="material-icons">check_circle</span>
                </div>
                <div>
                    <p class="kpi-title">Disponibles</p>
                    <h3 class="kpi-value">85</h3>
                    <div class="trend-row neutral">
                        <span>60% de ocupación</span>
                    </div>
                </div>
            </div>

            <!-- KPI Card 3: Reservas -->
            <div class="kpi-card">
                <div class="kpi-icon-box bg-amber">
                    <span class="material-icons">handshake</span>
                </div>
                <div>
                    <p class="kpi-title">Reservas</p>
                    <h3 class="kpi-value">12</h3>
                    <div class="trend-row warning">
                        <span class="material-icons">warning</span>
                        <span>4 expiran hoy</span>
                    </div>
                </div>
            </div>

            <!-- KPI Card 4: Mantenimiento -->
            <div class="kpi-card">
                <div class="kpi-icon-box bg-rose">
                    <span class="material-icons">build</span>
                </div>
                <div>
                    <p class="kpi-title">Mantenimiento</p>
                    <h3 class="kpi-value">8</h3>
                    <div class="trend-row danger">
                        <span>2 fuera de servicio</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Quick Actions & Status -->
        <div class="main-grid">
            
            <!-- Main Chart Area (Mockup) -->
            <div class="chart-card">
                <h3 class="card-title">Disponibilidad Histórica (últimos 6 meses)</h3>
                <div class="chart-container">
                    <!-- Mock Bars -->
                    <div class="chart-bar" style="height: 40%"><div class="bar-tooltip">40%</div></div>
                    <div class="chart-bar" style="height: 55%"><div class="bar-tooltip">55%</div></div>
                    <div class="chart-bar" style="height: 45%"><div class="bar-tooltip">45%</div></div>
                    <div class="chart-bar" style="height: 70%"><div class="bar-tooltip">70%</div></div>
                    <div class="chart-bar highlight" style="height: 85%"><div class="bar-tooltip">85%</div></div>
                    <div class="chart-bar" style="height: 60%"><div class="bar-tooltip">60%</div></div>
                </div>
                <div class="chart-labels">
                    <span>Jul</span><span>Ago</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dic</span>
                </div>
            </div>

            <!-- Recent Activity / Alerts -->
            <div class="alerts-card">
                <h3 class="card-title">Alertas del Sistema (QS41)</h3>
                
                <div class="alerts-list custom-scrollbar">
                    
                    <div class="alert-item danger">
                        <div class="alert-icon">
                            <span class="material-icons text-sm">error</span>
                        </div>
                        <div class="alert-content">
                            <h4>Falla Motor Elevación</h4>
                            <p>Grúa GT-015 • Reportado por Operador</p>
                            <span class="status-badge">DOWN</span>
                        </div>
                    </div>

                    <div class="alert-item warning">
                         <div class="alert-icon">
                            <span class="material-icons text-sm">schedule</span>
                        </div>
                        <div class="alert-content">
                            <h4>Reserva Blanda Expirada</h4>
                            <p>Cotización #10024 • Cliente Alpha</p>
                             <span class="status-badge">EXPIRADA</span>
                        </div>
                    </div>

                      <div class="alert-item info">
                         <div class="alert-icon">
                            <span class="material-icons text-sm">local_shipping</span>
                        </div>
                        <div class="alert-content">
                            <h4>Recepción (M-101)</h4>
                            <p>Nuevo Tramo Mástil TR-500</p>
                             <span class="status-badge">STOCK</span>
                        </div>
                    </div>

                </div>
                
                <button class="btn-ghost">
                    Ver Log de Movimientos
                </button>
            </div>
        </div>
    </div>
    `,
    styleUrls: ['./inventory-dashboard.component.css']
})
export class InventoryDashboardComponent { }
