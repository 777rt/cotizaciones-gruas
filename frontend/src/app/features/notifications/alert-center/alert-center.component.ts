import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { NotificationsService, SystemAlert, AlertType } from '../../../shared/services/notifications.service';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-alert-center',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatIconModule,
        MatButtonModule,
        MatListModule,
        MatChipsModule,
        RouterModule
    ],
    templateUrl: './alert-center.component.html',
    styleUrls: ['./alert-center.component.css']
})
export class AlertCenterComponent implements OnInit {
    alerts: SystemAlert[] = [];
    loading = false;

    constructor(private notificationsService: NotificationsService) { }

    ngOnInit(): void {
        this.loadAlerts();
        // Optional: trigger check on load
        this.notificationsService.checkTriggers().subscribe();
    }

    loadAlerts() {
        this.loading = true;
        this.notificationsService.getAlerts().subscribe({
            next: (data) => {
                this.alerts = data;
                this.loading = false;
            },
            error: () => this.loading = false
        });
    }

    markAsRead(id: number) {
        this.notificationsService.markAsRead(id).subscribe(() => {
            this.alerts = this.alerts.filter(a => a.id !== id);
        });
    }

    getIconForType(type: AlertType): string {
        switch (type) {
            case AlertType.CRITICAL: return 'error';
            case AlertType.WARNING: return 'warning';
            case AlertType.INFO: return 'info';
            default: return 'notifications';
        }
    }

    getClassForType(type: AlertType): string {
        switch (type) {
            case AlertType.CRITICAL: return 'alert-critical';
            case AlertType.WARNING: return 'alert-warning';
            case AlertType.INFO: return 'alert-info';
            default: return '';
        }
    }
}
