import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-logistics-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './logistics-detail-dialog.component.html',
    styleUrl: './logistics-detail-dialog.component.css'
})
export class LogisticsDetailDialogComponent {
    Math = Math;
    public chartData!: ChartConfiguration<any>['data'];
    public chartOptions!: ChartConfiguration<any>['options'];
    public chartType: any = 'line';

    constructor(
        public dialogRef: MatDialogRef<LogisticsDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupChart();
    }

    setupChart(): void {
        const isAssemblyTime = this.data.metadata.kpiName.includes('Montaje');

        if (isAssemblyTime) {
            // Chart para Tiempo de Montaje
            this.chartType = 'line';
            this.chartData = {
                labels: this.data.monthlyTrend.map((m: any) => m.month),
                datasets: [{
                    label: 'Tiempo Promedio (días)',
                    data: this.data.monthlyTrend.map((m: any) => m.avgTime),
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Meta',
                    data: Array(this.data.monthlyTrend.length).fill(this.data.summary.targetTime),
                    borderColor: '#10b981',
                    borderDash: [5, 5],
                    pointRadius: 0
                }]
            };
        } else {
            // Chart para Excepciones
            this.chartType = 'doughnut';
            this.chartData = {
                labels: this.data.distribution.bySeverity.map((s: any) => s.severity),
                datasets: [{
                    data: this.data.distribution.bySeverity.map((s: any) => s.count),
                    backgroundColor: this.data.distribution.bySeverity.map((s: any) => s.color)
                }]
            };
        }

        this.chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } }
        };
    }

    formatDate(date: any): string {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' });
    }

    getSeverityClass(severity: string): string {
        return `severity-${severity.toLowerCase()}`;
    }

    getStatusClass(status: string): string {
        return `status-${status.toLowerCase().replace(' ', '-')}`;
    }

    formatPercent(value: number): string {
        if (!value && value !== 0) return '0.0%';
        return `${value.toFixed(1)}%`;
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
