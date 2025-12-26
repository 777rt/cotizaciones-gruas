import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-accounts-receivable-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './accounts-receivable-detail-dialog.component.html',
    styleUrl: './accounts-receivable-detail-dialog.component.css'
})
export class AccountsReceivableDetailDialogComponent {
    Math = Math;
    public agingChartData!: ChartConfiguration<'doughnut'>['data'];
    public agingChartOptions!: ChartConfiguration<'doughnut'>['options'];

    constructor(
        public dialogRef: MatDialogRef<AccountsReceivableDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupAgingChart();
    }

    setupAgingChart(): void {
        this.agingChartData = {
            labels: this.data.aging.map((a: any) => a.label),
            datasets: [{
                data: this.data.aging.map((a: any) => a.value),
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444']
            }]
        };
        this.agingChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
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

    getAgingClass(dias: number): string {
        if (dias <= 30) return 'aging-current';
        if (dias <= 60) return 'aging-30';
        if (dias <= 90) return 'aging-60';
        return 'aging-90';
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
