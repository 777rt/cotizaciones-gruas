import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { ActivityLogsService, ActivityLog } from '../../../shared/data-access/activity-logs.service';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';

@Component({
  selector: 'app-logs-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, SidebarComponent],
  templateUrl: './logs-list.html',
  styleUrls: ['./logs-list.css']
})
export class LogsListComponent implements OnInit {
  allLogs: ActivityLog[] = [];
  searchTerm: string = '';
  sidebarOpen = false;

  // Stats oriented towards concern levels (preocupacidad)
  logStats = {
    info: 0,      // General info
    success: 0,   // All successful
    errors: 0,    // All failed
    warnings: 0   // Sensitive but successful actions
  };

  selectedLog: ActivityLog | null = null;
  currentFilter: 'all' | 'info' | 'success' | 'errors' | 'warnings' = 'all';

  constructor(
    private logsService: ActivityLogsService,
    private router: Router
  ) { }

  ngOnInit() {
    this.logsService.getRecentLogs(200).subscribe({
      next: (logs: ActivityLog[]) => {
        this.allLogs = logs;
        this.calculateStats();
      },
      error: (err: any) => console.error('Error loading logs', err)
    });
  }

  viewDetails(log: ActivityLog) {
    this.selectedLog = log;
  }

  closeDetails() {
    this.selectedLog = null;
  }

  filterByStats(type: 'all' | 'info' | 'success' | 'errors' | 'warnings') {
    this.currentFilter = (this.currentFilter === type) ? 'all' : type;
  }

  private calculateStats() {
    // 1. Errors (Failed operations)
    this.logStats.errors = this.allLogs.filter(l => !l.exitoso).length;

    // 2. Warnings (Successful but sensitive: delete/update/security)
    this.logStats.warnings = this.allLogs.filter(l =>
      l.exitoso && (
        l.accion?.toLowerCase().includes('delete') ||
        l.accion?.toLowerCase().includes('baja') ||
        l.accion?.toLowerCase().includes('remove') ||
        l.modulo?.toLowerCase().includes('seguridad')
      )
    ).length;

    // 3. Informational (General browsing/viewing)
    this.logStats.info = this.allLogs.filter(l =>
      l.exitoso && (
        l.accion?.toLowerCase().includes('view') ||
        l.accion?.toLowerCase().includes('list') ||
        l.accion?.toLowerCase().includes('acceder')
      )
    ).length;

    // 4. Success (General creations/updates that aren't warnings)
    this.logStats.success = this.allLogs.filter(l => l.exitoso).length;
  }

  get filteredLogs(): ActivityLog[] {
    let baseLogs = this.allLogs;

    // First filter by Stats Category if active
    if (this.currentFilter !== 'all') {
      baseLogs = baseLogs.filter(log => {
        switch (this.currentFilter) {
          case 'errors': return !log.exitoso;
          case 'warnings': return log.exitoso && (
            log.accion?.toLowerCase().includes('delete') ||
            log.accion?.toLowerCase().includes('baja') ||
            log.accion?.toLowerCase().includes('remove') ||
            log.modulo?.toLowerCase().includes('seguridad')
          );
          case 'info': return log.exitoso && (
            log.accion?.toLowerCase().includes('view') ||
            log.accion?.toLowerCase().includes('list') ||
            log.accion?.toLowerCase().includes('acceder')
          );
          case 'success': return log.exitoso;
          default: return true;
        }
      });
    }

    if (!this.searchTerm) return baseLogs;

    const term = this.searchTerm.toLowerCase();
    return baseLogs.filter(log =>
      log.accion?.toLowerCase().includes(term) ||
      log.modulo?.toLowerCase().includes(term) ||
      log.detalles?.toLowerCase().includes(term) ||
      log.usuario?.nombre?.toLowerCase().includes(term) ||
      log.usuario?.nombre_usuario?.toLowerCase().includes(term)
    );
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }
}
