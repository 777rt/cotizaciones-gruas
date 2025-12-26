import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-client-metrics-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './client-metrics-dialog.component.html',
    styleUrl: './client-metrics-dialog.component.css'
})
export class ClientMetricsDialogComponent {
    Math = Math;
    public chartData!: ChartConfiguration<any>['data'];
    public chartOptions!: ChartConfiguration<any>['options'];
    public chartType: any = 'line';

    constructor(
        public dialogRef: MatDialogRef<ClientMetricsDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupChart();
    }

    setupChart(): void {
        const kpiName = this.data.metadata.kpiName;

        if (kpiName.includes('Total')) {
            // Total Clientes - Crecimiento mensual
            this.chartType = 'line';
            this.chartData = {
                labels: this.data.monthlyGrowth.map((m: any) => m.month),
                datasets: [{
                    label: 'Total Clientes',
                    data: this.data.monthlyGrowth.map((m: any) => m.total),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            };
        } else if (kpiName.includes('Retención')) {
            // Retención - Tendencia mensual
            this.chartType = 'line';
            this.chartData = {
                labels: this.data.monthlyRetention.map((m: any) => m.month),
                datasets: [{
                    label: 'Tasa de Retención %',
                    data: this.data.monthlyRetention.map((m: any) => m.rate),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Meta',
                    data: Array(this.data.monthlyRetention.length).fill(this.data.summary.targetRate),
                    borderColor: '#3b82f6',
                    borderDash: [5, 5],
                    pointRadius: 0
                }]
            };
        } else if (kpiName.includes('Valor')) {
            // Valor Promedio - Barras por segmento
            this.chartType = 'bar';
            this.chartData = {
                labels: this.data.bySegment.map((s: any) => s.segment),
                datasets: [{
                    label: 'Valor Promedio',
                    data: this.data.bySegment.map((s: any) => s.avgValue),
                    backgroundColor: ['#3b82f6', '#10b981', '#f59e0b']
                }]
            };
        } else {
            // Clientes Activos - Dona por nivel
            this.chartType = 'doughnut';
            this.chartData = {
                labels: this.data.activityLevels.map((l: any) => l.level),
                datasets: [{
                    data: this.data.activityLevels.map((l: any) => l.count),
                    backgroundColor: ['#10b981', '#3b82f6', '#f59e0b']
                }]
            };
        }

        this.chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } }
        };
    }

    formatCurrency(value: number): string {
        return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(value);
    }

    formatPercent(value: number): string {
        if (!value && value !== 0) return '0.0%';
        return `${value.toFixed(1)}%`;
    }

    formatDate(date: any): string {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' });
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
