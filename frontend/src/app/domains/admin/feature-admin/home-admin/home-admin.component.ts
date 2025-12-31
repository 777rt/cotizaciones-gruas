import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService, User } from '@app/domains/auth/data-access/auth.service';
import { AdminDashboardService, DashboardData } from '../services/admin-dashboard.service';
import { MatIconModule } from '@angular/material/icon';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';

import { NgChartsModule } from 'ng2-charts';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, SidebarComponent, NgChartsModule],
  templateUrl: './home-admin.component.html',
  styleUrls: ['./home-admin.component.css']
})
export class HomeAdminComponent implements OnInit {
  user: User | null = null;
  userName: string = 'Administrador';

  // Data properties
  data: DashboardData | null = null;
  sidebarOpen: boolean = false;
  today: Date = new Date(); // Propiedad agregada

  constructor(
    private authService: AuthService,
    private dashboardService: AdminDashboardService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) { }

  // Chart Data
  public funnelChartData: any;
  public fleetChartData: any;
  public chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20, font: { size: 12, weight: 600 } } } }
  };

  ngOnInit(): void {
    this.user = this.authService.currentUserValue;
    if (this.user) {
      this.userName = this.user.nombre || this.user.nombreUsuario || 'Administrador';
    }

    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.dashboardService.getDashboardData().subscribe({
      next: (data: DashboardData) => {
        this.data = data;
        this.prepareCharts();
        this.cd.detectChanges();
      },
      error: (error: any) => {
        console.error('Error loading dashboard data:', error);
      }
    });
  }

  prepareCharts(): void {
    if (!this.data?.executiveKPIs) return;

    const comm = this.data.executiveKPIs.commercial;
    const inv = this.data.executiveKPIs.inventory;

    // Sales Funnel (Status Distribution)
    this.funnelChartData = {
      labels: ['Borrador', 'Evaluación', 'Generada', 'Aprobada'],
      datasets: [{
        label: 'Cotizaciones',
        data: [
          comm.conversionFunnel.borrador || 0,
          comm.conversionFunnel.enEvaluacion || 0,
          comm.conversionFunnel.generada || 0,
          comm.conversionFunnel.aprobada || 0
        ],
        backgroundColor: ['#e2e8f0', '#94a3b8', '#3b82f6', '#10b981'],
        borderWidth: 0,
        borderRadius: 8
      }]
    };

    // Fleet Health
    this.fleetChartData = {
      labels: ['Operativas', 'Mantención', 'Fuera Servicio'],
      datasets: [{
        data: [
          inv.disponibles || 0,
          inv.enMantenimiento || 0,
          inv.fueraServicio || 0
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        hoverBackgroundColor: ['#059669', '#d97706', '#dc2626'],
        borderWidth: 0,
        cutout: '75%'
      }]
    };
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
    console.log('Sidebar toggled:', this.sidebarOpen);
    this.cd.detectChanges();
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
    this.sidebarOpen = false;
  }

  // Helper method for template icons
  getIconForActionType(type: string | undefined): string {
    if (!type) return 'info_outline'; // Return Material icon name
    const iconMap: Record<string, string> = {
      'upload': 'cloud_upload',
      'edit': 'edit',
      'status': 'sync_alt',
      'approve': 'check_circle',
      'reject': 'cancel',
      'other': 'info'
    };
    return iconMap[type] || 'info';
  }

  logout(): void {
    this.authService.logout();
  }
}
