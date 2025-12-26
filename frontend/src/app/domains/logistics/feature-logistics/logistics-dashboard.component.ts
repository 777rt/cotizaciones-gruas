
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { LogisticsService, LogisticsKPIs as KPIResponse, Shipment, ATPResponse } from '@app/domains/logistics/data-access/logistics.service';

@Component({
  selector: 'app-logistics-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatTabsModule,
    MatChipsModule
  ],
  templateUrl: './logistics-dashboard.component.html',
  styleUrls: ['./logistics-dashboard.component.css']
})
export class LogisticsDashboardComponent implements OnInit {
  kpis: KPIResponse | null = null;
  shipments: Shipment[] = [];
  filter: string = 'all';

  // ATP State
  atpSku: string = 'GT-500-MASTIL';
  atpStrategy: 'push' | 'pull' = 'pull';
  atpResult: ATPResponse | null = null;

  constructor(private logisticsService: LogisticsService) { }

  ngOnInit() {
    this.loadData();
    this.calculateATP(); // Initial load
  }

  loadData() {
    this.logisticsService.getKPIs().subscribe((data: KPIResponse) => this.kpis = data);
    this.loadShipments();
  }

  loadShipments() {
    this.logisticsService.getShipments(this.filter).subscribe((data: Shipment[]) => this.shipments = data);
  }

  setFilter(filter: string) {
    this.filter = filter;
    this.loadShipments();
  }

  calculateATP() {
    this.logisticsService.calculateATP(this.atpSku, this.atpStrategy).subscribe((data: ATPResponse) => {
      this.atpResult = data;
    });
  }

  setStrategy(strategy: 'push' | 'pull') {
    this.atpStrategy = strategy;
    this.calculateATP();
  }

  resolveException(id: number) {
    this.logisticsService.resolveException(id).subscribe(() => {
      // Refresh list
      this.loadShipments();
      // Update KPI (mock update for UX)
      if (this.kpis) {
        this.kpis.exceptions.value -= 1;
      }
    });
  }

  getBadgeClass(status: string): string {
    switch (status) {
      case 'EN_RUTA':
        return 'status-in-transit';
      case 'RETRASADO':
        return 'status-delayed';
      case 'ENTREGADO':
        return 'status-delivered';
      default:
        return '';
    }
  }
}
