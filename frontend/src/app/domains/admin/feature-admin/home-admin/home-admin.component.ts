import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService, User } from '@app/domains/auth/data-access/auth.service';
import { AdminDashboardService, DashboardData } from '../services/admin-dashboard.service';
import { MatIconModule } from '@angular/material/icon';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, SidebarComponent],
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
        this.cd.detectChanges();
      },
      error: (error: any) => {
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
