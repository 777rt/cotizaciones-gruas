import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { SystemConfigService, SystemConfig, ConfigScope } from '@app/domains/shared/data-access/system-config.service';
import { SidebarComponent } from '@app/domains/shared/ui-common/sidebar/sidebar.component';
import { ScopeSelectorComponent } from '@app/domains/configuration/ui-configuration/scope-selector/scope-selector.component';
import { ConfigFieldComponent } from '@app/domains/configuration/ui-configuration/config-field/config-field.component';
import { PerformanceManagerComponent } from './components/performance-manager/performance-manager.component';
import { MaintenanceManagerComponent } from './components/maintenance-manager/maintenance-manager.component';

import { AssetManagerComponent } from './components/asset-manager/asset-manager.component';
import { PricingManagerComponent } from './components/pricing-manager/pricing-manager.component';
import { CommercialManagerComponent } from './components/commercial-manager/commercial-manager.component';
import { IntegrationsManagerComponent } from './components/integrations-manager/integrations-manager.component';
import { AnalyticsManagerComponent } from './components/analytics-manager/analytics-manager.component';
import { GovernanceManagerComponent } from './components/governance-manager/governance-manager.component';

@Component({
    selector: 'app-configuracion',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatTabsModule,
        MatButtonModule,
        MatCardModule,
        SidebarComponent,
        ScopeSelectorComponent,
        ConfigFieldComponent,
        PerformanceManagerComponent,
        MaintenanceManagerComponent,

        AssetManagerComponent,
        PricingManagerComponent,
        CommercialManagerComponent,
        IntegrationsManagerComponent,
        AnalyticsManagerComponent,
        GovernanceManagerComponent
    ],
    templateUrl: './configuracion.component.html',
    styleUrls: ['./configuracion.component.css']
})
export class ConfiguracionComponent implements OnInit {
    currentScope: ConfigScope = ConfigScope.DEFAULT;
    currentScopeId: number = 0;
    // Stats for the "Command Center" feel
    systemHealth = {
        status: 'Operational',
        uptime: '14d 2h',
        lastBackup: 'Hoy, 04:00 AM',
        cpuLoad: '12%',
        memoryUsage: '45%'
    };
    storageUsage = '60%'; // Default value

    securityStatus = {
        firewallEnabled: true,
        autoBackupEnabled: true
    };
    lastBackupInfo: string = '';
    creatingBackup = false;
    sidebarOpen = false;

    configs: SystemConfig[] = [];

    constructor(
        private configService: SystemConfigService,
        private dialog: MatDialog
    ) { }

    ngOnInit() {
        // Auto-open sidebar on desktop to fix layout overlap
        this.checkScreenSize();

        this.loadConfigs();
        this.loadSystemMetrics();
        this.loadSecurityConfig();
        // Refresh metrics every 30 seconds
        setInterval(() => this.loadSystemMetrics(), 30000);
    }

    checkScreenSize() {
        if (window.innerWidth >= 1024) {
            this.sidebarOpen = true;
        }
    }

    loadSystemMetrics() {
        this.configService.getSystemMetrics().subscribe({
            next: (metrics: any) => {
                this.systemHealth = {
                    status: metrics.status || 'Operational',
                    uptime: metrics.uptime || 'N/A',
                    lastBackup: metrics.lastBackup || 'N/A',
                    cpuLoad: metrics.cpuLoad || 'N/A',
                    memoryUsage: metrics.memoryUsage || 'N/A'
                };
                this.storageUsage = metrics.storageUsage || '60%';
                console.log('System metrics loaded:', metrics);
            },
            error: (err: any) => {
                console.error('Error loading system metrics:', err);
                // Keep default values on error
            }
        });
    }

    loadSecurityConfig() {
        this.configService.getSecurityConfig().subscribe({
            next: (config: any) => {
                this.securityStatus = {
                    firewallEnabled: config.firewallEnabled !== undefined ? config.firewallEnabled : true,
                    autoBackupEnabled: config.autoBackupEnabled !== undefined ? config.autoBackupEnabled : true
                };

                // Load last backup info
                this.configService.getLastBackup().subscribe({
                    next: (backup: any) => {
                        if (backup && backup.createdAt) {
                            const date = new Date(backup.createdAt);
                            this.lastBackupInfo = date.toLocaleString('es-CL');
                        }
                    },
                    error: (err: any) => console.error('Error loading last backup:', err)
                });
            },
            error: (err: any) => {
                console.error('Error loading security config:', err);
            }
        });
    }

    createManualBackup() {
        if (!confirm('¿Desea crear un respaldo manual de la base de datos? Esto puede tomar algunos minutos.')) {
            return;
        }

        this.creatingBackup = true;
        this.configService.createBackup().subscribe({
            next: (response: any) => {
                this.creatingBackup = false;
                alert(`Backup creado exitosamente!\n\nArchivo: ${response.backup.filename}\nTamaño: ${response.backup.size}\nDuración: ${response.backup.duration}`);
                this.loadSecurityConfig(); // Reload to update last backup info
            },
            error: (err: any) => {
                this.creatingBackup = false;
                console.error('Error creating backup:', err);
                alert('Error al crear el backup. Revise la consola para más detalles.');
            }
        });
    }

    toggleFirewall() {
        const newStatus = !this.securityStatus.firewallEnabled;
        const action = newStatus ? 'activar' : 'desactivar';

        if (!confirm(`¿Está seguro de ${action} el firewall de aplicación?`)) {
            return;
        }

        this.configService.saveSecurityConfig({ firewallEnabled: newStatus }).subscribe({
            next: (response: any) => {
                this.securityStatus.firewallEnabled = newStatus;
                alert(`Firewall ${newStatus ? 'activado' : 'desactivado'} correctamente.`);
            },
            error: (err: any) => {
                console.error('Error toggling firewall:', err);
                alert('Error al cambiar el estado del firewall.');
            }
        });
    }

    loadConfigs() {
        this.configService.findAll().subscribe({
            next: (data: SystemConfig[]) => {
                this.configs = data;
                // If no global configs, maybe initialize defaults? 
                // That's backend responsibility conceptually, or we check if empty here.
            },
            error: (err: any) => console.error('Error loading configs', err)
        });
    }

    restartServices() {
        if (!confirm('¿Estás seguro de reiniciar los servicios? Esto podría interrumpir conexiones activas momentáneamente.')) {
            return;
        }

        // Simular estado visual de carga o bloqueo si se desea
        this.configService.restartServices().subscribe({
            next: (res: any) => {
                alert('Servicios reiniciados correctamente. El sistema está operativo.');
                window.location.reload(); // Recargar frontend para "reiniciar" la vista
            },
            error: (err: any) => {
                console.error('Error restarting services:', err);
                alert('Error al reiniciar servicios. Revise la consola para más detalles.');
            }
        });
    }

    clearCache() {
        if (!confirm('¿Estás seguro de limpiar el caché del sistema? Esto puede mejorar el rendimiento pero podría causar una breve ralentización inicial.')) {
            return;
        }

        this.configService.clearCache().subscribe({
            next: (res: any) => {
                alert('Caché limpiado correctamente. El sistema está optimizado.');
                console.log('Cache cleared:', res);
            },
            error: (err: any) => {
                console.error('Error clearing cache:', err);
                alert('Error al limpiar el caché. Revise la consola para más detalles.');
            }
        });
    }

    getMemoryPercent(): number {
        const match = this.systemHealth.memoryUsage.match(/(\d+\.?\d*)/);
        return match ? parseFloat(match[1]) : 45;
    }

    getStoragePercent(): number {
        const match = this.storageUsage.match(/(\d+\.?\d*)/);
        return match ? parseFloat(match[1]) : 60;
    }

    openNetworkConfig() {
        import('./components/network-config-dialog/network-config-dialog.component').then(m => {
            this.dialog.open(m.NetworkConfigDialogComponent, {
                width: '900px',
                maxWidth: '95vw',
                maxHeight: '90vh',
                panelClass: 'network-config-dialog-panel'
            });
        });
    }

    openGlobalVariablesDialog() {
        import('./components/global-variables-dialog/global-variables-dialog.component').then(m => {
            const dialogRef = this.dialog.open(m.GlobalVariablesDialogComponent, {
                width: '900px',
                maxWidth: '95vw',
                maxHeight: '90vh',
                panelClass: 'global-variables-dialog-panel'
            });

            dialogRef.afterClosed().subscribe(() => {
                // Reload configs after dialog closes
                this.loadConfigs();
            });
        });
    }

    get globalConfigs() {
        // Filter by category or assume general ones. 
        // If categories are empty initially, display all that aren't technical
        return this.configs.filter(c => c.category === 'global' || !c.category);
    }

    onScopeChanged(event: { scope: ConfigScope, scopeId: number }) {
        console.log('Scope changed:', event);
        this.currentScope = event.scope;
        this.currentScopeId = event.scopeId;
        // Reload configurations for the new scope
        this.loadConfigs();
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }
}
