import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { NotificationsService, AlertConfig, TriggerSource, UpdateConfigDto } from '@app/domains/shared/data-access/notifications.service';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-alert-config',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatCardModule,
        MatIconModule,
        MatButtonModule,
        MatSlideToggleModule,
        MatSelectModule,
        MatSnackBarModule,
        RouterModule
    ],
    templateUrl: './alert-config.component.html',
    styleUrls: ['./alert-config.component.css']
})
export class AlertConfigComponent implements OnInit {
    configs: AlertConfig[] = [];
    loading = false;

    sources = Object.values(TriggerSource);

    constructor(
        private notificationsService: NotificationsService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.loadConfig();
    }

    loadConfig() {
        this.loading = true;
        this.notificationsService.getConfig().subscribe({
            next: (data: AlertConfig[]) => {
                this.configs = data;
                // Ensure all sources have a config object, create defaults if missing
                this.sources.forEach((source: TriggerSource) => {
                    if (!this.configs.find((c: AlertConfig) => c.triggerSource === source)) {
                        this.configs.push({
                            id: 0,
                            userId: 0,
                            triggerSource: source,
                            emailEnabled: false,
                            smsEnabled: false,
                            inAppEnabled: true,
                            frequency: 'daily'
                        });
                    }
                });
                this.loading = false;
            },
            error: () => this.loading = false
        });
    }

    saveConfig(config: AlertConfig) {
        const dto: UpdateConfigDto = {
            triggerSource: config.triggerSource,
            emailEnabled: config.emailEnabled,
            smsEnabled: config.smsEnabled,
            inAppEnabled: config.inAppEnabled,
            frequency: config.frequency
        };

        this.notificationsService.updateConfig(dto).subscribe({
            next: () => {
                this.snackBar.open('Configuración guardada', 'Cerrar', { duration: 3000 });
            },
            error: () => {
                this.snackBar.open('Error al guardar configuración', 'Cerrar', { duration: 3000 });
            }
        });
    }
}
