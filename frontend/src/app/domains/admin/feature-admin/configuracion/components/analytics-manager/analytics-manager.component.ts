import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSliderModule } from '@angular/material/slider';
import { FormsModule } from '@angular/forms';
import { AnalyticsService, KpiTarget } from '../../../../../configuration/data-access/analytics.service';

@Component({
    selector: 'app-analytics-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatProgressBarModule,
        MatSliderModule,
        FormsModule
    ],
    templateUrl: './analytics-manager.component.html',
    styleUrls: ['./analytics-manager.component.css']
})
export class AnalyticsManagerComponent implements OnInit {
    kpis: KpiTarget[] = [];
    salesData: any;
    opsData: any;

    constructor(private anaService: AnalyticsService) { }

    ngOnInit() {
        this.anaService.getKpis().subscribe(d => this.kpis = d);
        this.anaService.getSalesDashboard().subscribe(d => this.salesData = d);
        this.anaService.getOperationsDashboard().subscribe(d => this.opsData = d);
    }

    editKpi(kpi: KpiTarget) {
        const newVal = prompt(`Nueva meta para ${kpi.name} (${kpi.unit}):`, kpi.targetValue.toString());
        if (newVal) {
            this.anaService.updateKpi(kpi.id, { targetValue: parseFloat(newVal) }).subscribe(() => {
                this.ngOnInit(); // refresh
            });
        }
    }
}
