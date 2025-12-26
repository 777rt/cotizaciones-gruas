import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-average-margin-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './average-margin-detail-dialog.component.html',
    styleUrl: './average-margin-detail-dialog.component.css'
})
export class AverageMarginDetailDialogComponent {
    Math = Math;
    public rangeChartData!: ChartConfiguration<'bar'>['data'];
    public rangeChartOptions!: ChartConfiguration<'bar'>['options'];
    public trendChartData!: ChartConfiguration<'line'>['data'];
    public trendChartOptions!: ChartConfiguration<'line'>['options'];

    constructor(
        public dialogRef: MatDialogRef<AverageMarginDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupRangeChart();
        this.setupTrendChart();
    }

    setupRangeChart(): void {
        this.rangeChartData = {
            labels: this.data.distribution.byRange.map((r: any) => r.label),
            datasets: [{
                label: 'Cantidad',
                data: this.data.distribution.byRange.map((r: any) => r.count),
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#22c55e']
            }]
        };
        this.rangeChartOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        };
    }

    setupTrendChart(): void {
        this.trendChartData = {
            labels: this.data.distribution.monthlyTrend.map((m: any) => m.month),
            datasets: [{
                label: 'Margen %',
                data: this.data.distribution.monthlyTrend.map((m: any) => m.marginPercentage),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        };
        this.trendChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        };
    }

    formatCurrency(value: number): string {
        if (!value || value === 0) return '$0';
        if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
        return `$${value.toFixed(0)}`;
    }

    formatPercent(value: number): string {
        if (!value && value !== 0) return '0.0%';
        return `${value.toFixed(1)}%`;
    }

    getTrendIcon(trend: string): string {
        return trend === 'improving' ? 'trending_up' : trend === 'declining' ? 'trending_down' : 'trending_flat';
    }

    getTrendClass(trend: string): string {
        return trend === 'improving' ? 'trend-positive' : trend === 'declining' ? 'trend-negative' : 'trend-neutral';
    }

    getInsightIcon(type: string): string {
        const icons: Record<string, string> = { 'success': 'check_circle', 'warning': 'warning', 'info': 'info' };
        return icons[type] || 'info';
    }

    getInsightClass(type: string): string {
        return `insight-${type}`;
    }

    close(): void {
        this.dialogRef.close();
    }
}
