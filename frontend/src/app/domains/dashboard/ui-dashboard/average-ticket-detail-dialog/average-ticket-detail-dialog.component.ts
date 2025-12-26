import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

export interface AverageTicketDetailData {
    metadata: {
        kpiName: string;
        description: string;
        calculation: string;
        dataSource: string;
        lastUpdated: Date;
    };
    summary: {
        averageTicket: number;
        currentYearAvg: number;
        previousYearAvg: number;
        yearOverYearChange: number;
        trend: string;
        totalQuotations: number;
        totalValue: number;
        median: number;
        minValue: number;
        maxValue: number;
        stdDeviation: number;
    };
    distribution: {
        byRange: Array<{
            label: string;
            min: number;
            max: number;
            count: number;
        }>;
        monthlyTrend: Array<{
            month: string;
            monthName: string;
            count: number;
            totalValue: number;
            average: number;
        }>;
    };
    topQuotations: Array<any>;
    insights: Array<{
        type: string;
        title: string;
        message: string;
    }>;
}

@Component({
    selector: 'app-average-ticket-detail-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatIconModule,
        MatButtonModule,
        MatTabsModule,
        NgChartsModule
    ],
    templateUrl: './average-ticket-detail-dialog.component.html',
    styleUrl: './average-ticket-detail-dialog.component.css'
})
export class AverageTicketDetailDialogComponent {

    // Expose Math to template
    Math = Math;

    // Range Distribution Chart
    public rangeChartData!: ChartConfiguration<'bar'>['data'];
    public rangeChartOptions!: ChartConfiguration<'bar'>['options'];

    // Monthly Trend Chart
    public trendChartData!: ChartConfiguration<'line'>['data'];
    public trendChartOptions!: ChartConfiguration<'line'>['options'];

    constructor(
        public dialogRef: MatDialogRef<AverageTicketDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: AverageTicketDetailData
    ) {
        this.setupRangeChart();
        this.setupTrendChart();
    }

    setupRangeChart(): void {
        this.rangeChartData = {
            labels: this.data.distribution.byRange.map(r => r.label),
            datasets: [{
                label: 'Cantidad de Cotizaciones',
                data: this.data.distribution.byRange.map(r => r.count),
                backgroundColor: [
                    '#94a3b8',
                    '#60a5fa',
                    '#3b82f6',
                    '#2563eb',
                    '#1d4ed8',
                    '#1e40af'
                ],
                borderColor: [
                    '#64748b',
                    '#3b82f6',
                    '#2563eb',
                    '#1d4ed8',
                    '#1e40af',
                    '#1e3a8a'
                ],
                borderWidth: 1
            }]
        };

        this.rangeChartOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const total = this.data.summary.totalQuotations;
                            const percentage = total > 0 ? ((context.parsed.x / total) * 100).toFixed(1) : '0';
                            return `${context.parsed.x} cotizaciones (${percentage}%)`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        };
    }

    setupTrendChart(): void {
        this.trendChartData = {
            labels: this.data.distribution.monthlyTrend.map(m => m.month),
            datasets: [{
                label: 'Ticket Promedio',
                data: this.data.distribution.monthlyTrend.map(m => m.average),
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        };

        this.trendChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return `Promedio: ${this.formatCurrency(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => {
                            return this.formatCurrency(Number(value));
                        }
                    }
                }
            }
        };
    }

    formatCurrency(value: number): string {
        if (!value || value === 0) {
            return '$0';
        }
        if (value >= 1000000) {
            return `$${(value / 1000000).toFixed(1)}M`;
        } else if (value >= 1000) {
            return `$${(value / 1000).toFixed(0)}K`;
        }
        return `$${value.toFixed(0)}`;
    }

    formatPercent(value: number): string {
        if (!value && value !== 0) {
            return '0.0%';
        }
        return `${value.toFixed(1)}%`;
    }

    getTrendIcon(trend: string): string {
        const icons: Record<string, string> = {
            'increasing': 'trending_up',
            'decreasing': 'trending_down',
            'stable': 'trending_flat'
        };
        return icons[trend] || 'trending_flat';
    }

    getTrendClass(trend: string): string {
        const classes: Record<string, string> = {
            'increasing': 'trend-positive',
            'decreasing': 'trend-negative',
            'stable': 'trend-neutral'
        };
        return classes[trend] || 'trend-neutral';
    }

    getTrendLabel(trend: string): string {
        const labels: Record<string, string> = {
            'increasing': 'Creciendo',
            'decreasing': 'Declinando',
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

    getRangePercentage(count: number): number {
        return this.data.summary.totalQuotations > 0
            ? (count / this.data.summary.totalQuotations) * 100
            : 0;
    }

    close(): void {
        this.dialogRef.close();
    }
}
