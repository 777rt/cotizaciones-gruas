import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-otif-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './otif-detail-dialog.component.html',
    styleUrl: './otif-detail-dialog.component.css'
})
export class OTIFDetailDialogComponent {
    Math = Math;
    public otifChartData!: ChartConfiguration<'line'>['data'];
    public otifChartOptions!: ChartConfiguration<'line'>['options'];
    public failureChartData!: ChartConfiguration<'bar'>['data'];
    public failureChartOptions!: ChartConfiguration<'bar'>['options'];

    constructor(
        public dialogRef: MatDialogRef<OTIFDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupOTIFChart();
        this.setupFailureChart();
    }

    setupOTIFChart(): void {
        this.otifChartData = {
            labels: this.data.monthlyOTIF.map((m: any) => m.month),
            datasets: [{
                label: 'OTIF %',
                data: this.data.monthlyOTIF.map((m: any) => m.otif),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Meta',
                data: Array(this.data.monthlyOTIF.length).fill(this.data.summary.targetOTIF),
                borderColor: '#3b82f6',
                borderDash: [5, 5],
                pointRadius: 0
            }]
        };
        this.otifChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: { y: { min: 0, max: 100 } }
        };
    }

    setupFailureChart(): void {
        this.failureChartData = {
            labels: this.data.failureReasons.map((r: any) => r.reason),
            datasets: [{
                label: 'Cantidad',
                data: this.data.failureReasons.map((r: any) => r.count),
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6']
            }]
        };
        this.failureChartOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        };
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

    getTrendClass(trend: string): string {
        return trend === 'meeting' ? 'trend-positive' : trend === 'approaching' ? 'trend-neutral' : 'trend-negative';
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
