import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

export interface MonthlyQuotationsDetailData {
    metadata: {
        kpiName: string;
        description: string;
        calculation: string;
        dataSource: string;
        lastUpdated: Date;
    };
    summary: {
        currentMonth: number;
        previousMonth: number;
        monthOverMonthChange: number;
        trend: string;
        totalValue: number;
        avgValue: number;
        projectedTotal: number;
        daysElapsed: number;
        daysRemaining: number;
    };
    breakdown: {
        byStatus: {
            borrador: number;
            enEvaluacion: number;
            validadaTecnica: number;
            generada: number;
            negociacion: number;
            aprobada: number;
            rechazada: number;
        };
        dailyBreakdown: Array<{
            day: number;
            date: Date;
            count: number;
            value: number;
        }>;
    };
    topQuotations: Array<any>;
    monthlyComparison: Array<{
        month: string;
        count: number;
        change: number | null;
    }>;
    insights: Array<{
        type: string;
        title: string;
        message: string;
    }>;
}

@Component({
    selector: 'app-monthly-quotations-detail-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatIconModule,
        MatButtonModule,
        MatTabsModule,
        NgChartsModule
    ],
    templateUrl: './monthly-quotations-detail-dialog.component.html',
    styleUrl: './monthly-quotations-detail-dialog.component.css'
})
export class MonthlyQuotationsDetailDialogComponent {

    // Expose Math to template
    Math = Math;

    // Daily Chart Data
    public dailyChartData!: ChartConfiguration<'bar'>['data'];
    public dailyChartOptions!: ChartConfiguration<'bar'>['options'];

    // Status Distribution Chart
    public statusChartData!: ChartConfiguration<'doughnut'>['data'];
    public statusChartOptions!: ChartConfiguration<'doughnut'>['options'];

    constructor(
        public dialogRef: MatDialogRef<MonthlyQuotationsDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: MonthlyQuotationsDetailData
    ) {
        this.setupDailyChart();
        this.setupStatusChart();
    }

    setupDailyChart(): void {
        this.dailyChartData = {
            labels: this.data.breakdown.dailyBreakdown.map(d => `Día ${d.day}`),
            datasets: [{
                label: 'Cotizaciones por Día',
                data: this.data.breakdown.dailyBreakdown.map(d => d.count),
                backgroundColor: '#3b82f6',
                borderColor: '#2563eb',
                borderWidth: 1
            }]
        };

        this.dailyChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return `Cotizaciones: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        };
    }

    setupStatusChart(): void {
        const status = this.data.breakdown.byStatus;

        this.statusChartData = {
            labels: ['Borrador', 'En Evaluación', 'Validada', 'Generada', 'Negociación', 'Aprobada', 'Rechazada'],
            datasets: [{
                data: [
                    status.borrador,
                    status.enEvaluacion,
                    status.validadaTecnica,
                    status.generada,
                    status.negociacion,
                    status.aprobada,
                    status.rechazada
                ],
                backgroundColor: [
                    '#94a3b8',
                    '#f59e0b',
                    '#3b82f6',
                    '#8b5cf6',
                    '#f97316',
                    '#10b981',
                    '#ef4444'
                ]
            }]
        };

        this.statusChartOptions = {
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
            'growing': 'trending_up',
            'declining': 'trending_down',
            'stable': 'trending_flat'
        };
        return icons[trend] || 'trending_flat';
    }

    getTrendClass(trend: string): string {
        const classes: Record<string, string> = {
            'growing': 'trend-positive',
            'declining': 'trend-negative',
            'stable': 'trend-neutral'
        };
        return classes[trend] || 'trend-neutral';
    }

    getTrendLabel(trend: string): string {
        const labels: Record<string, string> = {
            'growing': 'Creciendo',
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

    getStatusLabel(status: string): string {
        const labels: Record<string, string> = {
            'borrador': 'Borrador',
            'en_evaluacion': 'En Evaluación',
            'validada_tecnica': 'Validada Técnicamente',
            'generada': 'Generada',
            'negociacion': 'En Negociación',
            'aprobada': 'Aprobada',
            'rechazada': 'Rechazada'
        };
        return labels[status] || status;
    }

    getStatusCount(status: string): number {
        const byStatus = this.data.breakdown.byStatus as Record<string, number>;
        return byStatus[status] || 0;
    }

    close(): void {
        this.dialogRef.close();
    }
}
