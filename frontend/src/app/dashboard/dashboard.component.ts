import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../auth/services/auth.service';
import { UsersService, DashboardStats } from '../features/usuarios/services/users.service';
import { ActivityLogsService, ActivityLog } from '../shared/services/activity-logs.service';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgChartsModule, MatIconModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  userName: string = '';
  userRole: string = '';
  stats: DashboardStats | null = null;
  recentLogs: ActivityLog[] = [];

  public trendChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Nuevos Usuarios',
        fill: true,
        tension: 0.4,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        pointBackgroundColor: '#2563eb',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#2563eb'
      }
    ]
  };
  public trendChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#f3f4f6'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  public distributionChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Nuevos (Último Mes)', 'Recurrentes'],
    datasets: [
      {
        data: [0, 0],
        backgroundColor: ['#f59e0b', '#10b981'],
        hoverBackgroundColor: ['#d97706', '#059669'],
        borderWidth: 0
      }
    ]
  };
  public distributionChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      }
    }
  };

  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private logsService: ActivityLogsService,
    private router: Router
  ) {
    const user = this.authService.currentUserValue;
    this.userName = user ? `${user.nombre} ${user.apellido}` : 'Usuario';
    this.userRole = user ? user.rol.replace('_', ' ') : '';
  }

  ngOnInit(): void {
    this.loadStats();
    this.loadLogs();
  }

  loadStats() {
    this.usersService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.updateCharts(data);
      },
      error: (err) => {
        console.error('Error loading dashboard stats', err);
      }
    });
  }

  loadLogs() {
    this.logsService.getRecentLogs(10).subscribe({
      next: (logs) => {
        this.recentLogs = logs;
      },
      error: (err) => {
        console.error('Error loading activity logs', err);
      }
    });
  }

  updateCharts(data: DashboardStats) {
    if (data.trendData) {
      this.trendChartData.labels = data.trendData.map(d => d.month);
      this.trendChartData.datasets[0].data = data.trendData.map(d => +d.count);
      this.trendChartData = { ...this.trendChartData };
    }

    if (data.newVsRecurring) {
      this.distributionChartData.datasets[0].data = [data.newVsRecurring.new, data.newVsRecurring.recurring];
      this.distributionChartData = { ...this.distributionChartData };
    }
  }

  navigateToUsers(): void {
    if (this.userRole === 'administrador') {
      this.router.navigate(['/usuarios']);
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
