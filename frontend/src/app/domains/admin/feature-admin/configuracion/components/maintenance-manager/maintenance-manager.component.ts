import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { FormsModule } from '@angular/forms';
import { MaintenanceService, Backup, SystemStatus, DiagnosticCheck } from '../../../../../configuration/data-access/maintenance.service';

@Component({
    selector: 'app-maintenance-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatListModule,
        MatSlideToggleModule,
        MatProgressBarModule,
        MatTooltipModule,
        MatMenuModule,
        FormsModule
    ],
    templateUrl: './maintenance-manager.component.html',
    styleUrls: ['./maintenance-manager.component.css']
})
export class MaintenanceManagerComponent implements OnInit {
    status?: SystemStatus;
    maintenanceMode = false;
    backups: Backup[] = [];
    diagnostics: DiagnosticCheck[] = [];

    backupInProgress = false;
    loadingDiagnostics = false;

    constructor(
        private maintenanceService: MaintenanceService
    ) { }

    ngOnInit() {
        this.loadStatus();
        this.loadBackups();
    }

    loadStatus() {
        this.maintenanceService.getStatus().subscribe(s => {
            this.status = s;
            this.maintenanceMode = s.maintenanceMode;
        });
    }

    loadBackups() {
        // Usar el servicio de mantenimiento que ahora tiene datos reales
        this.maintenanceService.listBackups().subscribe({
            next: (backups) => {
                this.backups = backups;
            },
            error: (err) => {
                console.error('Error loading backups:', err);
                this.backups = [];
            }
        });
    }

    toggleMaintenanceMode() {
        if (!confirm(`¿${this.maintenanceMode ? 'Activar' : 'Desactivar'} Modo Mantenimiento?`)) {
            this.maintenanceMode = !this.maintenanceMode;
            return;
        }

        this.maintenanceService.setMaintenanceMode(this.maintenanceMode).subscribe({
            next: (res) => console.log('Maintenance Mode Set', res),
            error: () => {
                this.maintenanceMode = !this.maintenanceMode;
                alert("Error al cambiar modo mantenimiento");
            }
        });
    }

    createBackup() {
        this.backupInProgress = true;
        // Usar el servicio de mantenimiento que ahora crea backups reales
        this.maintenanceService.createBackup().subscribe({
            next: () => {
                setTimeout(() => {
                    this.backupInProgress = false;
                    this.loadBackups(); // Recargar lista
                }, 3000); // Esperar 3 segundos para que el backup se complete
            },
            error: () => {
                this.backupInProgress = false;
                alert('Error al crear backup');
            }
        });
    }

    restoreBackup(id: string) {
        if (!confirm('ADVERTENCIA: Restaurar una copia sobrescribirá los datos actuales. ¿Está seguro?')) return;

        this.maintenanceService.restoreBackup(id).subscribe({
            next: (res) => {
                alert(res.message || 'Backup restaurado exitosamente');
            },
            error: (err) => {
                alert('Error al restaurar backup: ' + (err.error?.message || err.message));
            }
        });
    }

    downloadBackup(backup: Backup) {
        this.maintenanceService.downloadBackup(backup.id, backup.filename);
    }

    deleteBackup(id: string, filename: string) {
        if (!confirm(`¿Está seguro que desea eliminar el backup "${filename}"? Esta acción no se puede deshacer.`)) return;

        this.maintenanceService.deleteBackup(id).subscribe({
            next: () => {
                alert('Backup eliminado exitosamente');
                this.loadBackups(); // Recargar lista
            },
            error: (err) => {
                alert('Error al eliminar backup: ' + (err.error?.message || err.message));
            }
        });
    }

    runDiagnostics() {
        this.loadingDiagnostics = true;
        this.maintenanceService.runDiagnostics().subscribe(res => {
            this.diagnostics = res;
            this.loadingDiagnostics = false;
        });
    }

    clearDiagnostics() {
        this.diagnostics = [];
    }

    formatSize(bytes: string | number): string {
        const size = typeof bytes === 'string' ? parseInt(bytes) : bytes;
        if (size < 1024) return size + ' B';
        if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB';
        return (size / 1024 / 1024).toFixed(2) + ' MB';
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'ok': return 'text-green-600';
            case 'warning': return 'text-orange-500';
            case 'error': return 'text-red-600';
            default: return '';
        }
    }

    getStatusIcon(status: string): string {
        switch (status) {
            case 'ok': return 'check_circle';
            case 'warning': return 'warning';
            case 'error': return 'error';
            default: return 'help';
        }
    }
}
