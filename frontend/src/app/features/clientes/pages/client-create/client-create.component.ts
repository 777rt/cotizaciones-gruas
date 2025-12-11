import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../auth/services/auth.service';
import { ClientFormComponent } from '../../components/client-form/client-form.component';
import { ClientsService, CreateClientRequest } from '../../services/clients.service';

@Component({
    selector: 'app-client-create',
    standalone: true,
    imports: [CommonModule, ClientFormComponent, RouterModule, MatIconModule],
    template: `
    <!-- Sidebar Menu - Fijo y siempre visible -->
    <aside class="sidebar-menu" [class.open]="sidebarOpen">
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
    <div class="sidebar-backdrop" *ngIf="sidebarOpen" (click)="toggleSidebar()"></div>
    
    <div class="main-content-wrapper">
        <div class="page-container">
            <header class="page-header">
                <div class="header-left">
                     <button class="menu-toggle-btn" (click)="toggleSidebar()"><mat-icon>menu</mat-icon></button>
                     <button class="btn-back" (click)="navigateTo('/clientes')"><mat-icon>arrow_back</mat-icon></button>
                     <div class="header-content">
                        <h1>➕ Nuevo Cliente</h1>
                        <p>Registra un nuevo cliente en el sistema</p>
                     </div>
                </div>
            </header>

            <div *ngIf="errorMsg" class="alert-error">
                {{ errorMsg }}
            </div>

            <app-client-form 
                [loading]="loading" 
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
        .page-header { margin-bottom: 2rem; }
        .header-left { display: flex; align-items: center; gap: 16px; }
        .page-header h1 { color: #111827; margin: 0 0 4px 0; font-size: 28px; font-weight: 700; }
        .page-header p { color: #6b7280; margin: 0; }
        
        .menu-toggle-btn {
            display: none; background: #3b82f6; color: white; border: none;
            width: 44px; height: 44px; border-radius: 8px; cursor: pointer;
            align-items: center; justify-content: center;
        }
        .btn-back {
            background: white; border: 1px solid #e5e7eb; width: 44px; height: 44px;
            border-radius: 8px; cursor: pointer; display: flex; align-items: center;
            justify-content: center; color: #6b7280; transition: all 0.2s;
        }
        .btn-back:hover { border-color: #3b82f6; color: #3b82f6; }

        @media (max-width: 768px) {
            .main-content-wrapper { margin-left: 0; width: 100%; padding: 16px; }
            .sidebar-menu { transform: translateX(-100%); transition: transform 0.3s ease; }
            .sidebar-menu.open { transform: translateX(0); }
            .menu-toggle-btn { display: flex; }
            .sidebar-backdrop {
                display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0, 0, 0, 0.5); z-index: 998;
            }
        }
        .alert-error { background: #fee2e2; color: #991b1b; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid #fecaca; }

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
export class ClientCreateComponent implements OnInit {
    loading = false;
    errorMsg = '';

    // Sidebar properties
    sidebarOpen = false;
    userName = '';
    userRole = '';

    constructor(
        private clientsService: ClientsService,
        private router: Router,
        private authService: AuthService
    ) { }

    ngOnInit() {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.email || 'Usuario';
            this.userRole = user.rol || 'Sin rol';
        }
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
        this.sidebarOpen = false;
    }

    onSave(data: CreateClientRequest) {
        this.loading = true;
        this.errorMsg = '';

        this.clientsService.createClient(data).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/clientes']);
            },
            error: (err) => {
                this.loading = false;
                if (err.status === 409) {
                    this.errorMsg = 'Ya existe un cliente con este RUT.';
                } else {
                    this.errorMsg = 'Error al crear el cliente. Verifique los datos.';
                }
            }
        });
    }
}
