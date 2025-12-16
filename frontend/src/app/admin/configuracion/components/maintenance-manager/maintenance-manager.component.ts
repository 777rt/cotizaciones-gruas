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
import { MaintenanceService, Backup, SystemStatus, DiagnosticCheck } from '../../../../features/configuration/services/maintenance.service';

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
    template: `
    <div class="maintenance-grid">
        
        <!-- Left Column: Health & Diagnostics -->
        <div class="column-left">
            <!-- System Status Card -->
            <mat-card class="status-card">
                <mat-card-header>
                    <div class="avatar-square" mat-card-avatar>
                        <mat-icon>system_update</mat-icon>
                    </div>
                    <mat-card-title>Estado del Sistema</mat-card-title>
                    <mat-card-subtitle>Versión {{ status?.version }}</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                    <div class="status-info">
                        <div class="info-row">
                            <span class="label">Última Actualización:</span>
                            <span class="value">{{ status?.lastUpdate | date:'mediumDate' }}</span>
                        </div>
                        
                        <div class="maintenance-toggle">
                            <mat-slide-toggle 
                                color="warn" 
                                [(ngModel)]="maintenanceMode" 
                                (change)="toggleMaintenanceMode()">
                                Modo Mantenimiento
                            </mat-slide-toggle>
                            <p class="toggle-description">
                                Al activar, el sitio solo será accesible para administradores.
                            </p>
                        </div>
                    </div>
                </mat-card-content>
            </mat-card>

            <!-- Diagnostics Card -->
            <mat-card class="diagnostics-card">
                <mat-card-header>
                    <div class="avatar-square" mat-card-avatar>
                        <mat-icon>health_and_safety</mat-icon>
                    </div>
                    <mat-card-title>Diagnóstico del Sistema</mat-card-title>
                    <mat-card-subtitle>Verificación de componentes críticos</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                    <div class="diagnostic-actions">
                        <button 
                            mat-raised-button 
                            color="accent" 
                            class="diagnostic-btn" 
                            (click)="runDiagnostics()" 
                            [disabled]="loadingDiagnostics">
                            <mat-icon>monitor_heart</mat-icon> 
                            {{ loadingDiagnostics ? 'Ejecutando...' : 'Ejecutar Diagnóstico' }}
                        </button>
                        
                        <button 
                            *ngIf="diagnostics.length > 0"
                            mat-stroked-button 
                            class="clear-btn"
                            (click)="clearDiagnostics()">
                            <mat-icon>clear</mat-icon>
                            Limpiar
                        </button>
                    </div>

                    <div class="diagnostics-list" *ngIf="diagnostics.length > 0">
                        <mat-list role="list">
                            <mat-list-item role="listitem" *ngFor="let check of diagnostics">
                                <mat-icon matListItemIcon [ngClass]="getStatusColor(check.status)">
                                    {{ getStatusIcon(check.status) }}
                                </mat-icon>
                                <div matListItemTitle>{{ check.name }}</div>
                                <div matListItemLine>{{ check.message }}</div>
                            </mat-list-item>
                        </mat-list>
                    </div>

                    <div class="empty-diagnostics" *ngIf="diagnostics.length === 0 && !loadingDiagnostics">
                        <mat-icon>info</mat-icon>
                        <p>Ejecute un diagnóstico para verificar el estado del sistema</p>
                    </div>
                </mat-card-content>
            </mat-card>
        </div>

        <!-- Right Column: Backups -->
        <div class="column-right">
            <mat-card class="backups-card">
                <mat-card-header>
                    <div class="avatar-square" mat-card-avatar>
                        <mat-icon>cloud_download</mat-icon>
                    </div>
                    <mat-card-title>Copias de Seguridad</mat-card-title>
                    <mat-card-subtitle>Gestión de backups del sistema</mat-card-subtitle>
                    <div class="spacer"></div>
                    <button 
                        mat-mini-fab 
                        color="primary" 
                        (click)="createBackup()" 
                        [disabled]="backupInProgress" 
                        matTooltip="Crear Backup Ahora">
                        <mat-icon>add</mat-icon>
                    </button>
                </mat-card-header>
                <mat-card-content>
                    <p class="backup-description">
                        Los backups incluyen la base de datos y archivos de configuración esenciales.
                    </p>

                    <div *ngIf="backupInProgress" class="backup-progress">
                        <p class="progress-text">Creando copia de seguridad...</p>
                        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
                    </div>

                    <div class="backup-list">
                        <div class="backup-item" *ngFor="let bk of backups">
                            <div class="bk-icon">
                                <mat-icon>save_alt</mat-icon>
                            </div>
                            <div class="bk-info">
                                <div class="bk-name">{{ bk.filename }}</div>
                                <div class="bk-meta">
                                    {{ bk.date | date:'short' }} • {{ formatSize(bk.size) }} • 
                                    <span class="bk-type">{{ bk.type | uppercase }}</span>
                                </div>
                            </div>
                            <div class="bk-actions">
                                <button mat-icon-button [matMenuTriggerFor]="menu">
                                    <mat-icon>more_vert</mat-icon>
                                </button>
                                <mat-menu #menu="matMenu">
                                    <button mat-menu-item (click)="downloadBackup(bk)">
                                        <mat-icon>download</mat-icon> Descargar
                                    </button>
                                    <button mat-menu-item (click)="restoreBackup(bk.id)">
                                        <mat-icon>restore</mat-icon> Restaurar
                                    </button>
                                    <button mat-menu-item class="text-red-600" (click)="deleteBackup(bk.id, bk.filename)">
                                        <mat-icon color="warn">delete</mat-icon> Eliminar
                                    </button>
                                </mat-menu>
                            </div>
                        </div>

                        <div class="empty-backups" *ngIf="backups.length === 0 && !backupInProgress">
                            <mat-icon>cloud_off</mat-icon>
                            <p>No hay backups disponibles</p>
                        </div>
                    </div>
                </mat-card-content>
            </mat-card>
        </div>

    </div>
  `,
    styles: [`
    .maintenance-grid {
        display: grid;
        grid-template-columns: 1fr 2fr;
        gap: 1.5rem;
    }
    @media (max-width: 900px) {
        .maintenance-grid { grid-template-columns: 1fr; }
    }
    
    /* Avatar Square - Sin border-radius */
    .avatar-square {
        background: #4765A2 !important;
        color: white !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: 0 !important;
        width: 52px !important;
        height: 52px !important;
        min-width: 52px !important;
        min-height: 52px !important;
        padding: 10px !important;
        margin: 0 !important;
        overflow: visible !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
    }

    .avatar-square mat-icon {
        font-size: 32px !important;
        width: 32px !important;
        height: 32px !important;
        line-height: 1 !important;
    }

    /* Status Card */
    .status-card {
        margin-bottom: 1.5rem;
    }

    .status-info {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .info-row {
        display: flex;
        justify-content: space-between;
        padding: 0.75rem 0;
        border-bottom: 1px solid #E6E6E7;
    }

    .info-row .label {
        font-weight: 500;
        color: #4b5563;
    }

    .info-row .value {
        font-weight: 600;
        color: #111;
    }

    .maintenance-toggle {
        padding: 1rem;
        background: #fff5f5;
        border-radius: 8px;
        border: 1px solid #fed7d7;
    }

    .toggle-description {
        font-size: 0.75rem;
        color: #6b7280;
        margin: 0.5rem 0 0 0;
    }

    /* Diagnostics Card */
    .diagnostics-card {
        height: 100%;
    }

    .diagnostic-actions {
        display: flex;
        gap: 0.75rem;
        margin-bottom: 1rem;
    }

    .diagnostic-btn {
        flex: 1;
    }

    .clear-btn {
        flex-shrink: 0;
    }

    .diagnostics-list {
        margin-top: 1rem;
    }

    .empty-diagnostics {
        text-align: center;
        padding: 2rem 1rem;
        color: #9ca3af;
    }

    .empty-diagnostics mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #d1d5db;
        margin-bottom: 0.5rem;
    }

    .empty-diagnostics p {
        margin: 0;
        font-size: 0.875rem;
    }

    /* Backups Card */
    .backups-card {
        height: 100%;
    }

    .spacer { 
        flex: 1; 
    }

    .backup-description {
        font-size: 0.875rem;
        color: #6b7280;
        margin-bottom: 1rem;
        line-height: 1.5;
    }

    .backup-progress {
        margin-bottom: 1rem;
        padding: 0.75rem;
        background: #eff6ff;
        border-radius: 6px;
    }

    .progress-text {
        font-size: 0.75rem;
        color: #2563eb;
        margin: 0 0 0.5rem 0;
        font-weight: 500;
    }

    .backup-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        max-height: 500px;
        overflow-y: auto;
    }

    .backup-item {
        display: flex;
        align-items: center;
        padding: 1rem;
        background: #f8fafc;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
        transition: all 0.2s;
    }

    .backup-item:hover {
        background: #f1f5f9;
        border-color: #cbd5e1;
    }

    .bk-icon {
        color: #64748b;
        margin-right: 1rem;
        flex-shrink: 0;
    }

    .bk-icon mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
    }

    .bk-info {
        flex-grow: 1;
        min-width: 0;
    }

    .bk-name {
        font-weight: 600;
        color: #1e293b;
        font-size: 0.875rem;
        margin-bottom: 0.25rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .bk-meta {
        font-size: 0.75rem;
        color: #64748b;
    }

    .bk-type {
        background: #e0e7ff;
        color: #3730a3;
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 0.625rem;
        font-weight: 600;
    }

    .bk-actions {
        flex-shrink: 0;
    }

    .empty-backups {
        text-align: center;
        padding: 3rem 1rem;
        color: #9ca3af;
    }

    .empty-backups mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #d1d5db;
        margin-bottom: 0.75rem;
    }

    .empty-backups p {
        margin: 0;
        font-size: 0.875rem;
    }

    /* Status colors */
    .text-green-600 { color: #16a34a; }
    .text-red-600 { color: #dc2626; }
    .text-orange-500 { color: #f97316; }

    /* List overrides */
    mat-list-item { 
        height: auto !important; 
        margin-bottom: 0.5rem;
        padding: 0.5rem 0;
    }

    /* Scrollbar */
    .backup-list::-webkit-scrollbar {
        width: 6px;
    }

    .backup-list::-webkit-scrollbar-track {
        background: #f1f5f9;
        border-radius: 3px;
    }

    .backup-list::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 3px;
    }

    .backup-list::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
    }
  `]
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
