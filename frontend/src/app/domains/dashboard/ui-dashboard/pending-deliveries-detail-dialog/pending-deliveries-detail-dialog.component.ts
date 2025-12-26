import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-pending-deliveries-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './pending-deliveries-detail-dialog.component.html',
    styleUrl: './pending-deliveries-detail-dialog.component.css'
})
export class PendingDeliveriesDetailDialogComponent {
    Math = Math;
    public priorityChartData!: ChartConfiguration<'doughnut'>['data'];
    public priorityChartOptions!: ChartConfiguration<'doughnut'>['options'];

    constructor(
        public dialogRef: MatDialogRef<PendingDeliveriesDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupPriorityChart();
    }

    setupPriorityChart(): void {
        this.priorityChartData = {
            labels: this.data.distribution.byPriority.map((p: any) => p.priority),
            datasets: [{
                data: this.data.distribution.byPriority.map((p: any) => p.count),
                backgroundColor: this.data.distribution.byPriority.map((p: any) => p.color)
            }]
        };
        this.priorityChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        };
    }

    formatDate(date: any): string {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    getPriorityClass(priority: string): string {
        return `priority-${priority.toLowerCase()}`;
    }

    getStatusClass(status: string): string {
        if (status.includes('Preparación')) return 'status-preparing';
        if (status.includes('Tránsito')) return 'status-transit';
        return 'status-arrived';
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
