import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-total-equipment-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './total-equipment-detail-dialog.component.html',
    styleUrl: './total-equipment-detail-dialog.component.css'
})
export class TotalEquipmentDetailDialogComponent {
    Math = Math;
    public typeChartData!: ChartConfiguration<'bar'>['data'];
    public typeChartOptions!: ChartConfiguration<'bar'>['options'];
    public statusChartData!: ChartConfiguration<'doughnut'>['data'];
    public statusChartOptions!: ChartConfiguration<'doughnut'>['options'];

    constructor(
        public dialogRef: MatDialogRef<TotalEquipmentDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupTypeChart();
        this.setupStatusChart();
    }

    setupTypeChart(): void {
        this.typeChartData = {
            labels: this.data.distribution.byType.map((t: any) => t.type),
            datasets: [{
                label: 'Cantidad',
                data: this.data.distribution.byType.map((t: any) => t.count),
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']
            }]
        };
        this.typeChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        };
    }

    setupStatusChart(): void {
        this.statusChartData = {
            labels: this.data.distribution.byStatus.map((s: any) => s.status),
            datasets: [{
                data: this.data.distribution.byStatus.map((s: any) => s.count),
                backgroundColor: this.data.distribution.byStatus.map((s: any) => s.color)
            }]
        };
        this.statusChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        };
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
