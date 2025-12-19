import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { CotizacionesService } from '../../services/cotizaciones.service';
import { AuthService } from '../../../../auth/services/auth.service';

interface CommercialStats {
    financials: {
        pipelineValue: number;
        wonValue: number;
        lostValue: number;
        winRate: number;
        avgDealSize: number;
        avgCycleTime: number;
    };
    quotations: {
        total: number;
        thisMonth: number;
        lastMonth: number;
        growth: number;
    };
    statusDistribution: {
        borrador: number;
        enviada: number;
        aceptada: number;
        rechazada: number;
        perdida: number;
    };
    monthlyTrend: Array<{
        month: string;
        quotations: number;
        revenue: number;
        won: number;
    }>;
    topClients: Array<{
        name: string;
        quotations: number;
        revenue: number;
    }>;
    conversionFunnel: {
        draft: number;
        sent: number;
        reviewing: number;
        accepted: number;
    };
}

@Component({
    selector: 'app-dashboard-comercial',
    standalone: true,
    imports: [CommonModule, MatIconModule, NgChartsModule],
    templateUrl: './dashboard-comercial.component.html',
    styleUrls: ['./dashboard-comercial.component.css']
})
export class DashboardComercialComponent implements OnInit {
    userName: string = '';
    userRole: string = '';
    stats: CommercialStats | null = null;
    isLoading: boolean = true;

    // Chart: Revenue Trend (Line)
    public revenueTrendData: ChartConfiguration<'line'>['data'] = {
        labels: [],
        datasets: [
            {
                data: [],
                label: 'Ingresos Cerrados',
                fill: true,
                tension: 0.4,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                pointBackgroundColor: '#10b981',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#10b981',
                pointRadius: 4,
                pointHoverRadius: 6
            },
            {
                data: [],
                label: 'Cotizaciones Enviadas',
                fill: false,
                tension: 0.4,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#3b82f6',
                pointRadius: 4,
                pointHoverRadius: 6,
                borderDash: [5, 5]
            }
        ]
    };

    public revenueTrendOptions: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: {
                        size: 12,
                        family: 'Inter, sans-serif'
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: {
                    size: 14,
                    weight: 'bold'
                },
                bodyFont: {
                    size: 13
                },
                callbacks: {
                    label: (context) => {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(context.parsed.y);
                        }
                        return label;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#f3f4f6',
                    drawBorder: false
                },
                ticks: {
                    callback: (value) => {
                        return new Intl.NumberFormat('es-CL', {
                            style: 'currency',
                            currency: 'CLP',
                            notation: 'compact',
                            maximumFractionDigits: 1
                        }).format(value as number);
                    }
                }
            },
            x: {
                grid: {
                    display: false
                }
            }
        }
    };

    // Chart: Status Distribution (Doughnut)
    public statusDistData: ChartConfiguration<'doughnut'>['data'] = {
        labels: ['Borrador', 'Enviada', 'Aceptada', 'Rechazada', 'Perdida'],
        datasets: [
            {
                data: [],
                backgroundColor: [
                    '#94a3b8',
                    '#3b82f6',
                    '#10b981',
                    '#ef4444',
                    '#64748b'
                ],
                borderWidth: 0,
                hoverOffset: 8
            }
        ]
    };

    public statusDistOptions: ChartOptions<'doughnut'> = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 15,
                    font: {
                        size: 12,
                        family: 'Inter, sans-serif'
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12
            }
        }
    };

    // Chart: Conversion Funnel (Bar - Horizontal)
    public funnelData: ChartConfiguration<'bar'>['data'] = {
        labels: ['Borrador', 'Enviada', 'En Revisión', 'Aceptada'],
        datasets: [
            {
                data: [],
                backgroundColor: [
                    '#94a3b8',
                    '#3b82f6',
                    '#f59e0b',
                    '#10b981'
                ],
                borderRadius: 8,
                barThickness: 40
            }
        ]
    };

    public funnelOptions: ChartOptions<'bar'> = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                callbacks: {
                    label: (context) => {
                        return `${context.parsed.x} cotizaciones`;
                    }
                }
            }
        },
        scales: {
            x: {
                beginAtZero: true,
                grid: {
                    color: '#f3f4f6'
                }
            },
            y: {
                grid: {
                    display: false
                }
            }
        }
    };

    constructor(
        private cotizacionesService: CotizacionesService,
        private authService: AuthService,
        private router: Router
    ) {
        const user = this.authService.currentUserValue;
        this.userName = user ? `${user.nombre} ${user.apellido}` : 'Usuario';
        this.userRole = user ? user.rol.replace('_', ' ') : '';
    }

    ngOnInit(): void {
        this.loadCommercialStats();
    }

    loadCommercialStats(): void {
        this.isLoading = true;
        this.cotizacionesService.getDashboardStats().subscribe({
            next: (data) => {
                this.stats = data;
                this.updateCharts(data);
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading commercial stats', err);
                this.isLoading = false;
            }
        });
    }

    updateCharts(data: any): void {
        // Revenue Trend Chart
        if (data.monthlyTrend && data.monthlyTrend.length > 0) {
            this.revenueTrendData.labels = data.monthlyTrend.map((m: any) => m.month);
            this.revenueTrendData.datasets[0].data = data.monthlyTrend.map((m: any) => m.revenue || 0);
            this.revenueTrendData.datasets[1].data = data.monthlyTrend.map((m: any) => m.quotations * 1000000 || 0); // Simulated
            this.revenueTrendData = { ...this.revenueTrendData };
        }

        // Status Distribution Chart
        if (data.statusDistribution) {
            const dist = data.statusDistribution;
            this.statusDistData.datasets[0].data = [
                dist.borrador || 0,
                dist.enviada || 0,
                dist.aceptada || 0,
                dist.rechazada || 0,
                dist.perdida || 0
            ];
            this.statusDistData = { ...this.statusDistData };
        }

        // Conversion Funnel Chart
        if (data.conversionFunnel) {
            const funnel = data.conversionFunnel;
            this.funnelData.datasets[0].data = [
                funnel.draft || 0,
                funnel.sent || 0,
                funnel.reviewing || 0,
                funnel.accepted || 0
            ];
            this.funnelData = { ...this.funnelData };
        }
    }

    navigateToCotizaciones(): void {
        this.router.navigate(['/cotizaciones']);
    }

    navigateToNuevaCotizacion(): void {
        this.router.navigate(['/cotizaciones/nueva']);
    }

    formatCurrency(value: number): string {
        return new Intl.NumberFormat('es-CL', {
            style: 'currency',
            currency: 'CLP',
            maximumFractionDigits: 0
        }).format(value);
    }

    formatNumber(value: number): string {
        return new Intl.NumberFormat('es-CL').format(value);
    }

    formatPercent(value: number): string {
        return `${value.toFixed(1)}%`;
    }
}
