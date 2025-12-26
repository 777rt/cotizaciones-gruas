import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NotificationsService, SystemAlert, AlertType } from '@app/shared/data-access/notifications.service';

@Component({
    selector: 'app-alert-center',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule],
    templateUrl: './alert-center.component.html',
    styleUrls: ['./alert-center.component.css']
})
export class AlertCenterComponent implements OnInit {
    alerts: SystemAlert[] = [];
    loading: boolean = false;

    constructor(private notificationsService: NotificationsService) { }

    ngOnInit(): void {
        this.loadAlerts();
    }

    loadAlerts(): void {
        this.loading = true;
        this.notificationsService.getAlerts().subscribe({
            next: (alerts: SystemAlert[]) => {
                this.alerts = alerts;
                this.loading = false;
            },
            error: (err: any) => {
                console.error('Error loading alerts:', err);
                this.loading = false;
            }
        });
    }

    markAsRead(id: number): void {
        this.notificationsService.markAsRead(id).subscribe({
            next: () => {
                this.alerts = this.alerts.map(a => a.id === id ? { ...a, isRead: true } : a);
            },
            error: (err: any) => console.error('Error marking alert as read:', err)
        });
    }

    getAlertIcon(type: AlertType): string {
        switch (type) {
            case AlertType.CRITICAL: return 'error';
            case AlertType.WARNING: return 'warning';
            case AlertType.INFO: return 'info';
            default: return 'notifications';
        }
    }

    getAlertColorClass(type: AlertType): string {
        return `alert-type-${type}`;
    }
}
