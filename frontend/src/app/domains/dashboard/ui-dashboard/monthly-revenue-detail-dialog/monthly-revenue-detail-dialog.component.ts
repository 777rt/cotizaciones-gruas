import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

export interface MonthlyRevenueDetailData {
    metadata: any;
    summary: {
        currentRevenue: number;
        previousRevenue: number;
        monthOverMonthChange: number;
        trend: string;
        ytdTotal: number;
        ytdAverage: number;
        monthlyTarget: number;
        targetAchievement: number;
        projectedRevenue: number;
        daysElapsed: number;
        daysRemaining: number;
        transactionCount: number;
    };
    breakdown: {
        dailyBreakdown: Array<any>;
        topClients: Array<any>;
        monthlyTrend: Array<any>;
    };
    topTransactions: Array<any>;
    insights: Array<any>;
}

@Component({
    selector: 'app-monthly-revenue-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './monthly-revenue-detail-dialog.component.html',
    styleUrl: './monthly-revenue-detail-dialog.component.css'
})
export class MonthlyRevenueDetailDialogComponent {
    Math = Math;
    public dailyChartData!: ChartConfiguration<'line'>['data'];
    public dailyChartOptions!: ChartConfiguration<'line'>['options'];
    public clientsChartData!: ChartConfiguration<'doughnut'>['data'];
    public clientsChartOptions!: ChartConfiguration<'doughnut'>['options'];

    constructor(
        public dialogRef: MatDialogRef<MonthlyRevenueDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: MonthlyRevenueDetailData
    ) {
        this.setupDailyChart();
        this.setupClientsChart();
    }

    setupDailyChart(): void {
        this.dailyChartData = {
            labels: this.data.breakdown.dailyBreakdown.map(d => `Día ${d.day}`),
            datasets: [{
                label: 'Revenue Acumulado',
                data: this.data.breakdown.dailyBreakdown.map(d => d.cumulative),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }]
        };

        this.dailyChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (context) => `Revenue: ${this.formatCurrency(context.parsed.y)}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: (value) => this.formatCurrency(Number(value)) }
                }
            }
        };
    }

    setupClientsChart(): void {
        this.clientsChartData = {
            labels: this.data.breakdown.topClients.map(c => c.cliente),
            datasets: [{
                data: this.data.breakdown.topClients.map(c => c.revenue),
                backgroundColor: ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444']
            }]
        };

        this.clientsChartOptions = {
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

    getTrendIcon(trend: string): string {
        const icons: Record<string, string> = { 'growing': 'trending_up', 'declining': 'trending_down', 'stable': 'trending_flat' };
        return icons[trend] || 'trending_flat';
    }

    getTrendClass(trend: string): string {
        const classes: Record<string, string> = { 'growing': 'trend-positive', 'declining': 'trend-negative', 'stable': 'trend-neutral' };
        return classes[trend] || 'trend-neutral';
    }

    getTrendLabel(trend: string): string {
        const labels: Record<string, string> = { 'growing': 'Creciendo', 'declining': 'Declinando', 'stable': 'Estable' };
        return labels[trend] || 'Estable';
    }

    getInsightIcon(type: string): string {
        const icons: Record<string, string> = { 'success': 'check_circle', 'warning': 'warning', 'info': 'info', 'error': 'error' };
        return icons[type] || 'info';
    }

    getInsightClass(type: string): string {
        return `insight-${type}`;
    }

    close(): void {
        this.dialogRef.close();
    }
}
