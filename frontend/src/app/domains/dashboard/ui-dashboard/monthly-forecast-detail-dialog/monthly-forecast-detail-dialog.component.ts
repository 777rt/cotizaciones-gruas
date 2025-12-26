import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-monthly-forecast-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule, NgChartsModule],
    templateUrl: './monthly-forecast-detail-dialog.component.html',
    styleUrl: './monthly-forecast-detail-dialog.component.css'
})
export class MonthlyForecastDetailDialogComponent {
    Math = Math;
    public scenariosChartData!: ChartConfiguration<'bar'>['data'];
    public scenariosChartOptions!: ChartConfiguration<'bar'>['options'];
    public pipelineChartData!: ChartConfiguration<'doughnut'>['data'];
    public pipelineChartOptions!: ChartConfiguration<'doughnut'>['options'];

    constructor(
        public dialogRef: MatDialogRef<MonthlyForecastDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.setupScenariosChart();
        this.setupPipelineChart();
    }

    setupScenariosChart(): void {
        const scenarios = [this.data.scenarios.pessimistic, this.data.scenarios.realistic, this.data.scenarios.optimistic];
        this.scenariosChartData = {
            labels: scenarios.map((s: any) => s.label),
            datasets: [{
                label: 'Forecast',
                data: scenarios.map((s: any) => s.forecast),
                backgroundColor: ['#ef4444', '#3b82f6', '#10b981']
            }]
        };
        this.scenariosChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        };
    }

    setupPipelineChart(): void {
        this.pipelineChartData = {
            labels: this.data.pipeline.byStage.map((s: any) => this.getStageLabel(s.stage)),
            datasets: [{
                data: this.data.pipeline.byStage.map((s: any) => s.value),
                backgroundColor: ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981']
            }]
        };
        this.pipelineChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        };
    }

    getStageLabel(stage: string): string {
        const labels: Record<string, string> = {
            'enEvaluacion': 'En Evaluación',
            'validadaTecnica': 'Validada',
            'generada': 'Generada',
            'negociacion': 'Negociación'
        };
        return labels[stage] || stage;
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

    getConfidenceIcon(confidence: string): string {
        return confidence === 'high' ? 'verified' : confidence === 'medium' ? 'info' : 'warning';
    }

    getConfidenceClass(confidence: string): string {
        return confidence === 'high' ? 'confidence-high' : confidence === 'medium' ? 'confidence-medium' : 'confidence-low';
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
