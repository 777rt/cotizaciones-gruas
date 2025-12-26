import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

export interface PipelineDetailData {
    metadata: {
        kpiName: string;
        description: string;
        calculation: string;
        dataSource: string;
        lastUpdated: Date;
    };
    summary: {
        totalValue: number;
        totalCount: number;
        averageValue: number;
    };
    breakdown: {
        byStatus: any;
    };
    topQuotations: Array<{
        id: number;
        codigo: string;
        cliente: string;
        estado: string;
        valor: number;
        fechaCreacion: Date;
        fechaVigencia: Date;
    }>;
    historical: Array<{
        period: string;
        startDate: Date;
        endDate: Date;
        value: number;
        count: number;
    }>;
    insights: Array<{
        type: string;
        title: string;
        message: string;
    }>;
}

@Component({
    selector: 'app-pipeline-detail-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatIconModule,
        MatButtonModule,
        MatTabsModule,
        NgChartsModule
    ],
    templateUrl: './pipeline-detail-dialog.component.html',
    styleUrl: './pipeline-detail-dialog.component.css'
})
export class PipelineDetailDialogComponent {

    // Historical Chart Data
    public historicalChartData!: ChartConfiguration<'line'>['data'];
    public historicalChartOptions!: ChartConfiguration<'line'>['options'];

    constructor(
        public dialogRef: MatDialogRef<PipelineDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: PipelineDetailData
    ) {
        this.setupHistoricalChart();
    }

    setupHistoricalChart(): void {
        this.historicalChartData = {
            labels: this.data.historical.map(h => h.period),
            datasets: [{
                label: 'Valor del Pipeline',
                data: this.data.historical.map(h => h.value),
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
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
                            return `Valor: ${this.formatCurrency(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => this.formatCurrency(Number(value))
                    }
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

    getStatusLabel(status: string): string {
        const labels: Record<string, string> = {
            'borrador': 'Borrador',
            'en_evaluacion': 'En Evaluación',
            'validada_tecnica': 'Validada Técnicamente',
            'generada': 'Generada',
            'negociacion': 'En Negociación'
        };
        return labels[status] || status;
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
