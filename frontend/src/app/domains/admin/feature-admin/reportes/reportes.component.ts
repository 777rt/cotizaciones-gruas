import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminAdvancedAnalyticsService } from '../services/admin-advanced-analytics.service';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';
import { Observable, forkJoin } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-reportes',
    standalone: true,
    imports: [CommonModule, SidebarComponent, MatIconModule],
    templateUrl: './reportes.component.html',
    styleUrls: ['./reportes.component.css']
})
export class ReportesComponent implements OnInit {
    private analyticsService = inject(AdminAdvancedAnalyticsService);

    executiveKPIs: any = null;
    paretoData: any[] = [];
    geographicData: any[] = [];
    telemetryData: any[] = [];
    loading = true;

    activeTab: 'dashboard' | 'pareto' | 'geo' | 'telemetry' = 'dashboard';

    ngOnInit(): void {
        this.loadAllData();
    }

    loadAllData() {
        this.loading = true;
        forkJoin({
            kpis: this.analyticsService.getExecutiveKPIs(),
            pareto: this.analyticsService.getParetoData(),
            geo: this.analyticsService.getGeographicAnalysis(),
            telemetry: this.analyticsService.getTelemetryData()
        }).subscribe({
            next: (data) => {
                this.executiveKPIs = data.kpis;
                this.paretoData = data.pareto;
                this.geographicData = data.geo;
                this.telemetryData = data.telemetry;
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading reports data', err);
                this.loading = false;
            }
        });
    }

    setTab(tab: 'dashboard' | 'pareto' | 'geo' | 'telemetry') {
        this.activeTab = tab;
    }

    // Helper for KPI styling
    getKpiClass(value: string, min: number, max: number) {
        const val = parseFloat(value);
        if (val < min) return 'kpi-danger';
        if (val >= min && val <= max) return 'kpi-success';
        return 'kpi-warning';
    }

    // Helper for template
    parseFloat(value: string): number {
        return parseFloat(value);
    }

    exportToExcel() {
        console.log('Exporting to Excel...');
        // Real implementation would use exceljs or similar
        alert('Exportando a Excel (Simulado)');
    }

    exportToPDF() {
        console.log('Exporting to PDF...');
        // Real implementation would use jspdf or similar
        alert('Exportando a PDF Ejecutivo (Simulado)');
    }
}
