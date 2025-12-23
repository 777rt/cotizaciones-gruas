import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

export interface WinRateDetailData {
    metadata: {
        kpiName: string;
        description: string;
        calculation: string;
        dataSource: string;
        lastUpdated: Date;
    };
    summary: {
        winRate: number;
        lossRate: number;
        totalCerradas: number;
        totalGanadas: number;
        totalPerdidas: number;
        valorGanado: number;
        valorPerdido: number;
        avgDealSize: number;
        trend: string;
    };
    breakdown: {
        topWins: Array<any>;
        topLosses: Array<any>;
        lossReasons: {
            precio: number;
            tiempoRespuesta: number;
            competencia: number;
            otros: number;
        };
    };
    conversionFunnel: {
        total: number;
        enProceso: number;
        cerradas: number;
        ganadas: number;
        perdidas: number;
    };
    historical: Array<{
        month: string;
        startDate: Date;
        endDate: Date;
        ganadas: number;
        perdidas: number;
        total: number;
        winRate: number;
    }>;
    insights: Array<{
        type: string;
        title: string;
        message: string;
    }>;
}

@Component({
    selector: 'app-win-rate-detail-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatIconModule,
        MatButtonModule,
        MatTabsModule,
        NgChartsModule
    ],
    templateUrl: './win-rate-detail-dialog.component.html',
    styleUrl: './win-rate-detail-dialog.component.css'
})
export class WinRateDetailDialogComponent {

    // Historical Chart Data
    public historicalChartData!: ChartConfiguration<'line'>['data'];
    public historicalChartOptions!: ChartConfiguration<'line'>['options'];

    // Loss Reasons Chart Data
    public lossReasonsChartData!: ChartConfiguration<'doughnut'>['data'];
    public lossReasonsChartOptions!: ChartConfiguration<'doughnut'>['options'];

    constructor(
        public dialogRef: MatDialogRef<WinRateDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: WinRateDetailData
    ) {
        this.setupHistoricalChart();
        this.setupLossReasonsChart();
    }

    setupHistoricalChart(): void {
        this.historicalChartData = {
            labels: this.data.historical.map(h => h.month),
            datasets: [{
                label: 'Win Rate (%)',
                data: this.data.historical.map(h => h.winRate),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4
            }]
        };

        this.historicalChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return `Win Rate: ${context.parsed.y.toFixed(1)}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: (value) => `${value}%`
                    }
                }
            }
        };
    }

    setupLossReasonsChart(): void {
        const reasons = this.data.breakdown.lossReasons;

        this.lossReasonsChartData = {
            labels: ['Precio', 'Tiempo de Respuesta', 'Competencia', 'Otros'],
            datasets: [{
                data: [reasons.precio, reasons.tiempoRespuesta, reasons.competencia, reasons.otros],
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#64748b']
            }]
        };

        this.lossReasonsChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        };
    }

    formatCurrency(value: number): string {
        if (value >= 1000000) {
            return `$${(value / 1000000).toFixed(1)}M`;
        } else if (value >= 1000) {
            return `$${(value / 1000).toFixed(0)}K`;
        }
        return `$${value.toFixed(0)}`;
    }

    formatPercent(value: number): string {
        return `${value.toFixed(1)}%`;
    }

    getTrendIcon(trend: string): string {
        const icons: Record<string, string> = {
            'improving': 'trending_up',
            'declining': 'trending_down',
            'stable': 'trending_flat'
        };
        return icons[trend] || 'trending_flat';
    }

    getTrendClass(trend: string): string {
        const classes: Record<string, string> = {
            'improving': 'trend-positive',
            'declining': 'trend-negative',
            'stable': 'trend-neutral'
        };
        return classes[trend] || 'trend-neutral';
    }

    getTrendLabel(trend: string): string {
        const labels: Record<string, string> = {
            'improving': 'Mejorando',
            'declining': 'Declinando',
            'stable': 'Estable'
        };
        return labels[trend] || 'Estable';
    }

    getInsightIcon(type: string): string {
        const icons: Record<string, string> = {
            'success': 'check_circle',
            'warning': 'warning',
            'info': 'info',
            'error': 'error'
        };
        return icons[type] || 'info';
    }

    getInsightClass(type: string): string {
        return `insight-${type}`;
    }

    close(): void {
        this.dialogRef.close();
    }
}
