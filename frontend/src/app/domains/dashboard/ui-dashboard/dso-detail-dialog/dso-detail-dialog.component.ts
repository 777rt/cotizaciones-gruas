import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-dso-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './dso-detail-dialog.component.html',
    styleUrl: './dso-detail-dialog.component.css'
})
export class DSODetailDialogComponent {
    Math = Math;
    public dsoChartData!: ChartConfiguration<'line'>['data'];
    public dsoChartOptions!: ChartConfiguration<'line'>['options'];

    constructor(
        public dialogRef: MatDialogRef<DSODetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupDSOChart();
    }

    setupDSOChart(): void {
        this.dsoChartData = {
            labels: this.data.monthlyDSO.map((m: any) => m.month),
            datasets: [{
                label: 'DSO (días)',
                data: this.data.monthlyDSO.map((m: any) => m.dso),
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Meta',
                data: Array(this.data.monthlyDSO.length).fill(this.data.summary.targetDSO),
                borderColor: '#10b981',
                borderDash: [5, 5],
                pointRadius: 0
            }]
        };
        this.dsoChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } }
        };
    }

    formatCurrency(value: number): string {
        if (!value || value === 0) return '$0';
        if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
        return `$${value.toFixed(0)}`;
    }

    getTrendIcon(trend: string): string {
        return trend === 'improving' ? 'trending_down' : trend === 'declining' ? 'trending_up' : 'trending_flat';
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
