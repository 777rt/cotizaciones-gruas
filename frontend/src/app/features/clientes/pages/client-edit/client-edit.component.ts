import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../auth/services/auth.service';
import { ClientFormComponent } from '../../components/client-form/client-form.component';
import { ClientsService, CreateClientRequest } from '../../services/clients.service';

@Component({
    selector: 'app-client-edit',
    standalone: true,
    imports: [CommonModule, ClientFormComponent, RouterModule, MatIconModule],
    template: `
    <!-- Sidebar Menu - Fijo y siempre visible -->
    <aside class="sidebar-menu">
        <div class="sidebar-header">
            <h2>Menú Admin</h2>
        </div>
        <nav class="sidebar-nav">
            <ul>
                <li><a (click)="navigateTo('/admin/home')"><mat-icon class="icon">home</mat-icon> Dashboard</a></li>
                <li><a (click)="navigateTo('/usuarios')"><mat-icon class="icon">people</mat-icon> Usuarios</a></li>
                <li><a (click)="navigateTo('/clientes')" class="active"><mat-icon class="icon">business</mat-icon> Clientes</a></li>
                <li><a (click)="navigateTo('/equipos')"><mat-icon class="icon">construction</mat-icon> Equipos</a></li>
                <li><a (click)="navigateTo('/cotizaciones')"><mat-icon class="icon">receipt_long</mat-icon> Cotizaciones</a></li>
                <li class="divider"></li>
                <li><a (click)="navigateTo('/configuracion')"><mat-icon class="icon">settings</mat-icon> Configuración</a></li>
                <li><a (click)="navigateTo('/logs')"><mat-icon class="icon">list_alt</mat-icon> Logs del Sistema</a></li>
            </ul>
        </nav>
        <div class="sidebar-footer">
            <div class="user-info">
                <div class="avatar">{{ userName.charAt(0) }}</div>
                <div class="details">
                    <span class="name">{{ userName }}</span>
                    <span class="role">{{ userRole }}</span>
                </div>
            </div>
            <button class="logout-btn" (click)="logout()">
                <mat-icon>logout</mat-icon> Cerrar Sesión
            </button>
        </div>
    </aside>

    <div class="main-content-wrapper">
        <div class="page-container">
            <header class="page-header">
                <h1>✏️ Editar Cliente</h1>
                <p>Modifica la información del cliente</p>
            </header>

            <div *ngIf="errorMsg" class="alert-error">
                {{ errorMsg }}
            </div>

            <div *ngIf="loadingData" class="loading-state">
                <div class="spinner"></div>
                <p>Cargando datos...</p>
            </div>

            <app-client-form 
                *ngIf="clientData"
                [initialData]="clientData"
                [isEdit]="true"
                [loading]="saving" 
                (save)="onSave($event)">
            </app-client-form>
        </div>
    </div>
    `,
    styles: [`
        :host { display: block; background: var(--bg-light); min-height: 100vh; padding: 0; }

        /* Main Wrapper */
        .main-content-wrapper {
            margin-left: 280px;
            width: calc(100% - 280px);
            min-height: 100vh;
            padding: 24px;
            box-sizing: border-box;
            background: #f3f4f6;
        }

        .page-container { padding: 0; max-width: 1000px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; text-align: center; }
        .page-header h1 { color: #111827; margin-bottom: 0.5rem; font-size: 28px; font-weight: 700; }
        .page-header p { color: #6b7280; }
        .alert-error { background: #fee2e2; color: #991b1b; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid #fecaca; }
        .loading-state { text-align: center; padding: 3rem; color: #6b7280; }
        .spinner { width: 40px; height: 40px; border: 4px solid #e5e7eb; border-top: 4px solid #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1rem; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        /* Sidebar Styling (Matches other components) */
        .sidebar-menu {
            position: fixed;
            top: 0;
            left: 0;
            width: 280px;
            height: 100vh;
            background: #ffffff;
            box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
            z-index: 999;
            display: flex;
            flex-direction: column;
            border-right: 1px solid #e5e7eb;
            overflow-y: auto;
        }

        .sidebar-header { padding: 2rem 1.5rem; border-bottom: 1px solid #f1f5f9; }
        .sidebar-header h2 { font-size: 1.5rem; font-weight: 800; color: #1e293b; margin: 0; letter-spacing: -0.5px; }

        .sidebar-nav { flex: 1; padding: 1.5rem 0; }
        .sidebar-nav ul { list-style: none; padding: 0; margin: 0; }
        .sidebar-nav li { margin-bottom: 0.5rem; }
        .sidebar-nav a { display: flex; align-items: center; padding: 0.875rem 1.5rem; color: #64748b; text-decoration: none; transition: all 0.2s; cursor: pointer; border-left: 3px solid transparent; font-weight: 500; }
        .sidebar-nav a:hover { background: #f8fafc; color: #3b82f6; border-left-color: #3b82f6; }
        .sidebar-nav a.active { background: #eff6ff; color: #3b82f6; font-weight: 600; border-left-color: #3b82f6; }
        .sidebar-nav .icon { margin-right: 0.75rem; font-size: 1.25rem; display: flex; }
        .sidebar-nav li.divider { height: 1px; background: #e2e8f0; margin: 1rem 1.5rem; }

        .sidebar-footer { padding: 1.5rem; border-top: 1px solid #e2e8f0; background: #f8fafc; }
        .user-info { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; padding: 0.75rem; background: white; border-radius: 8px; border: 1px solid #e2e8f0; }
        .user-info .avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; }
        .user-info .details { display: flex; flex-direction: column; }
        .user-info .name { font-weight: 600; font-size: 0.9rem; color: #1e293b; }
        .user-info .role { font-size: 0.75rem; color: #64748b; text-transform: uppercase; }

        .logout-btn { width: 100%; padding: 0.75rem; background: white; border: 1px solid #e2e8f0; color: #64748b; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; font-weight: 500; transition: all 0.2s; }
        .logout-btn:hover { background: #fee2e2; border-color: #ef4444; color: #ef4444; }

        @media (max-width: 768px) {
            .main-content-wrapper { margin-left: 0; width: 100%; padding: 16px; }
            .sidebar-menu { display: none; }
        }
    `]
})
export class ClientEditComponent implements OnInit {
    clientData: any = null;
    clientId: number = 0;
    loadingData = true;
    saving = false;
    errorMsg = '';

    // Sidebar properties
    userName = '';
    userRole = '';

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private clientsService: ClientsService,
        private authService: AuthService
    ) { }

    ngOnInit() {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.email || 'Usuario';
            this.userRole = user.rol || 'Sin rol';
        }

        this.clientId = Number(this.route.snapshot.paramMap.get('id'));
        if (this.clientId) {
            this.loadClient();
        }
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
    }

    loadClient() {
        this.clientsService.getClient(this.clientId).subscribe({
            next: (data) => {
                this.clientData = data;
                this.loadingData = false;
            },
            error: (err) => {
                this.errorMsg = 'Error al cargar el cliente o no tienes permisos.';
                this.loadingData = false;
                setTimeout(() => this.router.navigate(['/clientes']), 2000);
            }
        });
    }

    onSave(data: CreateClientRequest) {
        this.saving = true;
        this.errorMsg = '';

        this.clientsService.updateClient(this.clientId, data).subscribe({
            next: () => {
                this.saving = false;
                this.router.navigate(['/clientes']);
            },
            error: (err) => {
                this.saving = false;
                if (err.status === 403) {
                    this.errorMsg = 'No tienes permisos para editar este cliente (solo el creador o admin puede).';
                } else {
                    this.errorMsg = 'Error al actualizar el cliente.';
                }
            }
        });
    }
}
