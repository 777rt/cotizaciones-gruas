import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService, User } from '../../auth/services/auth.service';
import { AdminDashboardService, DashboardData } from '../services/admin-dashboard.service';
import { IndicadoresComponent } from '../../shared/components/indicadores/indicadores.component';

import { AlertCenterComponent } from '../../features/notifications/alert-center/alert-center.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, IndicadoresComponent, AlertCenterComponent, SidebarComponent],
  templateUrl: './home-admin.component.html',
  styleUrls: ['./home-admin.component.css']
})
export class HomeAdminComponent implements OnInit {
  user: User | null = null;
  userName: string = 'Administrador';

  // Data properties
  data: DashboardData | null = null;
  sidebarOpen: boolean = false;

  constructor(
    private authService: AuthService,
    private dashboardService: AdminDashboardService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.user = this.authService.currentUserValue;
    if (this.user) {
      this.userName = this.user.nombre || this.user.nombre_usuario || 'Administrador';
    }

    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.dashboardService.getDashboardData().subscribe({
      next: (data) => {
        this.data = data;
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
      }
    });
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

  // Helper for chart widths (simple CSS charts)
  getWorkflowBarWidth(count: number): string {
    if (!this.data) return '0%';
    const max = Math.max(...this.data.workflowChart.map(i => i.count));
    return (max === 0 ? 0 : (count / max) * 100) + '%';
  }

  getStageTimeWidth(days: number): string {
    if (!this.data) return '0%';
    const max = Math.max(...this.data.stageTimeChart.map(i => i.days));
    return (max === 0 ? 0 : (days / max) * 100) + '%';
  }

  logout(): void {
    this.authService.logout();
  }
}
