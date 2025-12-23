import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { DashboardService, ExecutiveKPIs } from '../../services/dashboard.service';
import { PipelineDetailDialogComponent } from '../../components/pipeline-detail-dialog/pipeline-detail-dialog.component';
import { WinRateDetailDialogComponent } from '../../components/win-rate-detail-dialog/win-rate-detail-dialog.component';
import { Subject, takeUntil, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
    selector: 'app-executive-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatButtonModule,
        MatDialogModule,
        NgChartsModule
    ],
    templateUrl: './executive-dashboard.component.html',
    styleUrl: './executive-dashboard.component.css'
})
export class ExecutiveDashboardComponent implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();

    // Make Math available in template
    Math = Math;

    kpis: ExecutiveKPIs | null = null;
    isLoading = true;
    error: string | null = null;

    // Chart Data - Pipeline Distribution
    public pipelineChartData: ChartConfiguration<'doughnut'>['data'] = {
        labels: [],
        datasets: [{
            data: [],
            backgroundColor: [
                '#94a3b8', // Borrador - Gray
                '#f59e0b', // En Evaluación - Amber
                '#3b82f6', // Validada - Blue
                '#10b981', // Generada - Green
                '#8b5cf6', // Negociación - Purple
                '#22c55e', // Aprobada - Green
                '#ef4444'  // Rechazada - Red
            ],
            borderWidth: 0
        }]
    };

    public pipelineChartOptions: ChartOptions<'doughnut'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 12,
                    font: { size: 11, family: 'Inter' },
                    usePointStyle: true
                }
            },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        return `${label}: ${value} cotizaciones`;
                    }
                }
            }
        }
    };

    // Chart Data - Equipment Distribution by Type
    public equipmentTypeChartData: ChartConfiguration<'bar'>['data'] = {
        labels: ['Grúa Torre', 'Grúa Móvil', 'Pluma', 'Equipo Apoyo', 'Otro'],
        datasets: [{
            data: [],
            backgroundColor: '#6366f1',
            borderRadius: 6,
            barThickness: 30
        }]
    };

    public equipmentTypeChartOptions: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) => `${context.parsed.y} equipos`
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { stepSize: 1 },
                grid: { display: false }
            },
            x: {
                grid: { display: false }
            }
        }
    };

    // Chart Data - Conversion Funnel
    public funnelChartData: ChartConfiguration<'bar'>['data'] = {
        labels: ['Borradores', 'En Evaluación', 'Generadas', 'Aprobadas'],
        datasets: [{
            data: [],
            backgroundColor: '#10b981',
            borderRadius: 8,
            barThickness: 35
        }]
    };

    public funnelChartOptions: ChartOptions<'bar'> = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) => `${context.parsed.x} cotizaciones`
                }
            }
        },
        scales: {
            x: {
                beginAtZero: true,
                grid: { display: false }
            },
            y: {
                grid: { display: false }
            }
        }
    };

    constructor(
        private dashboardService: DashboardService,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        this.loadDashboardData();

        // Auto-refresh every 5 minutes
        timer(0, 300000)
            .pipe(
                switchMap(() => this.dashboardService.getExecutiveKPIs()),
                takeUntil(this.destroy$)
            )
            .subscribe({
                next: (data: ExecutiveKPIs) => {
                    this.kpis = data;
                    this.updateCharts();
                    this.isLoading = false;
                },
                error: (err: any) => {
                    console.error('Error loading dashboard:', err);
                    this.error = 'Error al cargar los datos del dashboard';
                    this.isLoading = false;
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    loadDashboardData(): void {
        this.isLoading = true;
        this.dashboardService.getExecutiveKPIs().subscribe({
            next: (data: ExecutiveKPIs) => {
                this.kpis = data;
                this.updateCharts();
                this.isLoading = false;
            },
            error: (err: any) => {
                console.error('Error loading dashboard:', err);
                this.error = 'Error al cargar los datos del dashboard';
                this.isLoading = false;
            }
        });
    }

    updateCharts(): void {
        if (!this.kpis) return;

        // Update Pipeline Distribution Chart
        const dist = this.kpis.commercial.statusDistribution;
        this.pipelineChartData.labels = ['Borrador', 'En Evaluación', 'Validada', 'Generada', 'Negociación', 'Aprobada', 'Rechazada'];
        this.pipelineChartData.datasets[0].data = [
            dist.borrador,
            dist.enEvaluacion,
            dist.validada,
            dist.generada,
            dist.negociacion,
            dist.aprobada,
            dist.rechazada
        ];

        // Update Equipment Type Chart
        const equipDist = this.kpis.inventory.distribucionTipo;
        this.equipmentTypeChartData.datasets[0].data = [
            equipDist.gruaTorre,
            equipDist.gruaMovil,
            equipDist.pluma,
            equipDist.equipoApoyo,
            equipDist.otro
        ];

        // Update Funnel Chart
        const funnel = this.kpis.commercial.conversionFunnel;
        this.funnelChartData.datasets[0].data = [
            funnel.borrador,
            funnel.enEvaluacion,
            funnel.generada,
            funnel.aprobada
        ];
    }

    formatCurrency(value: number): string {
        if (value >= 1000000) {
            return `$${(value / 1000000).toFixed(1)}M`;
        } else if (value >= 1000) {
            return `$${(value / 1000).toFixed(0)}K`;
        }
        return `$${value.toFixed(0)}`;
    }

    formatNumber(value: number): string {
        return value.toLocaleString('es-CL');
    }

    formatPercent(value: number): string {
        return `${value.toFixed(1)}%`;
    }

    formatDays(value: number): string {
        return `${value.toFixed(1)} días`;
    }

    getAlertIcon(type: string): string {
        switch (type) {
            case 'error': return 'error';
            case 'warning': return 'warning';
            case 'info': return 'info';
            default: return 'notifications';
        }
    }

    getAlertClass(type: string): string {
        switch (type) {
            case 'error': return 'alert-error';
            case 'warning': return 'alert-warning';
            case 'info': return 'alert-info';
            default: return '';
        }
    }

    getTrendIcon(value: number): string {
        return value >= 0 ? 'trending_up' : 'trending_down';
    }

    getTrendClass(value: number): string {
        return value >= 0 ? 'trend-positive' : 'trend-negative';
    }

    refreshData(): void {
        this.loadDashboardData();
    }

    openPipelineDetail(): void {
        this.dashboardService.getPipelineDetail().subscribe({
            next: (data) => {
                this.dialog.open(PipelineDetailDialogComponent, {
                    width: '900px',
                    maxWidth: '95vw',
                    maxHeight: '90vh',
                    data: data,
                    panelClass: 'pipeline-detail-dialog'
                });
            },
            error: (err) => {
                console.error('Error loading pipeline detail:', err);
            }
        });
    }

    openWinRateDetail(): void {
        this.dashboardService.getWinRateDetail().subscribe({
            next: (data) => {
                this.dialog.open(WinRateDetailDialogComponent, {
                    width: '900px',
                    maxWidth: '95vw',
                    maxHeight: '90vh',
                    data: data,
                    panelClass: 'win-rate-detail-dialog'
                });
            },
            error: (err) => {
                console.error('Error loading win rate detail:', err);
            }
        });
    }
}
