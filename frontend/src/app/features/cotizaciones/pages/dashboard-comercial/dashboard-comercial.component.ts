import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-dashboard-comercial',
  standalone: true,
  imports: [CommonModule, MatIconModule], // chart modules removed for simplicity first
  template: `
    <div class="dashboard-comercial-page">
      <!-- Welcome Section -->
      <div class="welcome-section">
        <h2>Hola, ¡Bienvenido de nuevo! 👋</h2>
        <p>Aquí tienes el resumen de tu rendimiento comercial hoy.</p>
      </div>

      <!-- KPIs Grid -->
      <div class="kpi-grid">
        <!-- KPI 1: Pipeline -->
        <div class="kpi-card">
          <div class="kpi-header">
            <div class="icon-box blue">
              <mat-icon>trending_up</mat-icon>
            </div>
            <div class="trend positive">
              <mat-icon>arrow_upward</mat-icon> +12.5%
            </div>
          </div>
          <div class="kpi-body">
            <h3>Pipeline Activo</h3>
            <div class="value">$45,000,000</div>
            <div class="subtitle">Valor total en negociación</div>
          </div>
        </div>

        <!-- KPI 2: Ventas Cerradas -->
        <div class="kpi-card">
          <div class="kpi-header">
            <div class="icon-box green">
              <mat-icon>check_circle</mat-icon>
            </div>
            <div class="trend positive">
              <mat-icon>arrow_upward</mat-icon> +5.2%
            </div>
          </div>
          <div class="kpi-body">
            <h3>Ventas Cerradas</h3>
            <div class="value">$12,500,000</div>
            <div class="subtitle">Ingresos este mes</div>
          </div>
        </div>

        <!-- KPI 3: Win Rate -->
        <div class="kpi-card">
          <div class="kpi-header">
            <div class="icon-box purple">
              <mat-icon>pie_chart</mat-icon>
            </div>
            <div class="trend negative">
              <mat-icon>arrow_downward</mat-icon> -2.1%
            </div>
          </div>
          <div class="kpi-body">
            <h3>Tasa de Cierre</h3>
            <div class="value">32.5%</div>
            <div class="subtitle">Eficiencia comercial</div>
          </div>
        </div>

        <!-- KPI 4: Cotizaciones -->
        <div class="kpi-card">
          <div class="kpi-header">
            <div class="icon-box orange">
              <mat-icon>request_quote</mat-icon>
            </div>
            <div class="trend neutral">
              <mat-icon>remove</mat-icon> 0%
            </div>
          </div>
          <div class="kpi-body">
            <h3>Cotizaciones</h3>
            <div class="value">24</div>
            <div class="subtitle">Generadas este mes</div>
          </div>
        </div>
      </div>

      <!-- Charts Section (Static Mockups for Visual Impact) -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>Tendencia de Ventas (Últimos 6 meses)</h3>
          <div class="chart-mockup">
            <div class="bar" style="height: 40%"></div>
            <div class="bar" style="height: 65%"></div>
            <div class="bar" style="height: 55%"></div>
            <div class="bar" style="height: 80%"></div>
            <div class="bar" style="height: 70%"></div>
            <div class="bar active" style="height: 90%"></div>
          </div>
          <div class="chart-labels">
            <span>Jul</span><span>Ago</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dic</span>
          </div>
        </div>

        <div class="chart-card">
          <h3>Estado del Funnel</h3>
          <div class="funnel-mockup">
            <div class="funnel-stage stage-1">
              <span>Leads (45)</span>
              <div class="bar-horizontal" style="width: 100%"></div>
            </div>
            <div class="funnel-stage stage-2">
              <span>Cotizados (24)</span>
              <div class="bar-horizontal" style="width: 70%"></div>
            </div>
            <div class="funnel-stage stage-3">
              <span>Negociación (12)</span>
              <div class="bar-horizontal" style="width: 45%"></div>
            </div>
            <div class="funnel-stage stage-4">
              <span>Cerrados (8)</span>
              <div class="bar-horizontal" style="width: 25%"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-comercial-page {
      padding: 1.5rem;
      max-width: 1600px;
      margin: 0 auto;
    }

    .welcome-section {
      margin-bottom: 2rem;
    }

    .welcome-section h2 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #111827;
      margin: 0 0 0.5rem 0;
    }

    .welcome-section p {
      color: #6b7280;
      font-size: 1rem;
      margin: 0;
    }

    /* KPI Grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .kpi-card {
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
      border: 1px solid #f3f4f6;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    }

    .kpi-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .icon-box {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .icon-box mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
      color: white;
    }

    .icon-box.blue { background: linear-gradient(135deg, #60a5fa, #2563eb); box-shadow: 0 4px 10px rgba(37, 99, 235, 0.2); }
    .icon-box.green { background: linear-gradient(135deg, #34d399, #059669); box-shadow: 0 4px 10px rgba(5, 150, 105, 0.2); }
    .icon-box.purple { background: linear-gradient(135deg, #a78bfa, #7c3aed); box-shadow: 0 4px 10px rgba(124, 58, 237, 0.2); }
    .icon-box.orange { background: linear-gradient(135deg, #fbbf24, #d97706); box-shadow: 0 4px 10px rgba(217, 119, 6, 0.2); }

    .trend {
      display: flex;
      align-items: center;
      font-size: 0.875rem;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 20px;
    }

    .trend mat-icon { font-size: 16px; width: 16px; height: 16px; margin-right: 2px; }
    .trend.positive { color: #059669; background: #ecfdf5; }
    .trend.negative { color: #dc2626; background: #fef2f2; }
    .trend.neutral { color: #6b7280; background: #f3f4f6; }

    .kpi-body h3 {
      font-size: 0.9rem;
      color: #6b7280;
      font-weight: 500;
      margin: 0 0 0.5rem 0;
    }

    .kpi-body .value {
      font-size: 2rem;
      font-weight: 700;
      color: #111827;
      line-height: 1;
      margin-bottom: 0.5rem;
    }

    .kpi-body .subtitle {
      font-size: 0.875rem;
      color: #9ca3af;
    }

    /* Charts Grid */
    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
    }

    .chart-card {
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
      border: 1px solid #f3f4f6;
    }

    .chart-card h3 {
      font-size: 1.1rem;
      font-weight: 600;
      color: #374151;
      margin: 0 0 1.5rem 0;
    }

    /* Simple CSS Mockup Charts */
    .chart-mockup {
      display: flex;
      align-items: flex-end;
      height: 200px;
      gap: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .bar {
      flex: 1;
      background: #e5e7eb;
      border-radius: 8px 8px 0 0;
      transition: height 1s ease-out;
    }

    .bar.active {
      background: #3b82f6;
    }

    .chart-labels {
      display: flex;
      justify-content: space-between;
      margin-top: 0.5rem;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .funnel-mockup {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .funnel-stage {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .funnel-stage span {
      font-size: 0.9rem;
      color: #4b5563;
      font-weight: 500;
    }

    .bar-horizontal {
      height: 24px;
      background: #eff6ff;
      border-radius: 6px;
      position: relative;
    }

    .bar-horizontal::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      width: 100%;
      background: linear-gradient(90deg, #3b82f6 0%, rgba(59, 130, 246, 0.2) 100%);
      border-radius: 6px;
      opacity: 0.8;
    }

    .stage-1 .bar-horizontal::after { width: 100%; background: #3b82f6; }
    .stage-2 .bar-horizontal::after { width: 70%; background: #60a5fa; }
    .stage-3 .bar-horizontal::after { width: 45%; background: #93c5fd; }
    .stage-4 .bar-horizontal::after { width: 25%; background: #10b981; } /* Green for closed */
  `]
})
export class DashboardComercialComponent {
}
