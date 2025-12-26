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
  logs: ActivityLog[] = [];
  sidebarOpen = false;

  constructor(
    private logsService: ActivityLogsService,
    private router: Router
  ) { }

  ngOnInit() {
    this.logsService.getRecentLogs(100).subscribe({
      next: (logs: ActivityLog[]) => this.logs = logs,
      error: (err: any) => console.error('Error loading logs', err)
    });
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }
}
