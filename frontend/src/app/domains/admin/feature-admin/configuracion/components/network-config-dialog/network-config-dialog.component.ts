import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { FormsModule } from '@angular/forms';
import { SystemConfigService } from '@app/domains/shared/data-access/system-config.service';

@Component({
    selector: 'app-network-config-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSlideToggleModule,
        MatTabsModule,
        FormsModule
    ],
    templateUrl: './network-config-dialog.component.html',
    styleUrls: ['./network-config-dialog.component.css']
})
export class NetworkConfigDialogComponent implements OnInit {
    loading = true;
    networkInfo: any = null;

    // Configuration settings
    config = {
        backendPort: 3000,
        frontendPort: 4200,
        corsEnabled: true,
        corsOrigins: 'http://localhost:4200',
        apiPrefix: '/api/v1',
        rateLimitEnabled: true,
        rateLimitMax: 100,
        rateLimitWindow: 15
    };

    constructor(
        private dialogRef: MatDialogRef<NetworkConfigDialogComponent>,
        private configService: SystemConfigService
    ) { }

    ngOnInit() {
        this.loadNetworkInfo();
        this.loadNetworkConfig();
    }

    loadNetworkInfo() {
        this.loading = true;
        this.configService.getNetworkInfo().subscribe({
            next: (data: any) => {
                this.networkInfo = data;
                this.loading = false;
                console.log('Network info loaded:', data);
            },
            error: (err: any) => {
                console.error('Error loading network info:', err);
                this.loading = false;
            }
        });
    }

    loadNetworkConfig() {
        this.configService.getNetworkConfig().subscribe({
            next: (config: any) => {
                this.config = {
                    backendPort: config.backendPort || 3000,
                    frontendPort: config.frontendPort || 4200,
                    corsEnabled: config.corsEnabled !== undefined ? config.corsEnabled : true,
                    corsOrigins: config.corsOrigins || 'http://localhost:4200',
                    apiPrefix: config.apiPrefix || '/api/v1',
                    rateLimitEnabled: config.rateLimitEnabled !== undefined ? config.rateLimitEnabled : true,
                    rateLimitMax: config.rateLimitMax || 100,
                    rateLimitWindow: config.rateLimitWindow || 15
                };
                console.log('Network config loaded:', this.config);
            },
            error: (err: any) => {
                console.error('Error loading network config:', err);
                // Keep default values on error
            }
        });
    }

    saveConfig() {
        console.log('Saving network configuration:', this.config);

        // In a real implementation, this would save to the backend
        this.configService.saveNetworkConfig(this.config).subscribe({
            next: (response: any) => {
                alert('Configuración de red guardada correctamente. Algunos cambios pueden requerir reiniciar los servicios.');
                console.log('Network config saved:', response);
            },
            error: (err: any) => {
                console.error('Error saving network config:', err);
                alert('Error al guardar la configuración de red.');
            }
        });
    }

    testConnection() {
        console.log('Testing network connection...');
        this.configService.testNetworkConnection().subscribe({
            next: (response: any) => {
                let message = `Estado: ${response.status}\n`;
                message += `Mensaje: ${response.message || 'Prueba completada'}\n`;
                message += `Latencia: ${response.latency}ms\n`;
                message += `Interfaces Activas: ${response.activeInterfaces}/${response.totalInterfaces}\n`;

                if (response.interfaces && response.interfaces.length > 0) {
                    message += `\nInterfaces:\n`;
                    response.interfaces.forEach((iface: any) => {
                        message += `  - ${iface.name} (${iface.ip4 || 'N/A'})\n`;
                    });
                }

                alert(message);
            },
            error: (err: any) => {
                console.error('Connection test failed:', err);
                alert('Error al probar la conexión de red.');
            }
        });
    }

    close() {
        this.dialogRef.close();
    }

    getInterfaceIcon(iface: any): string {
        if (iface.internal) return 'router';
        if (iface.type === 'wireless') return 'wifi';
        return 'settings_ethernet';
    }

    getStatusColor(status: string): string {
        return status === 'up' ? 'success' : 'warn';
    }
}
