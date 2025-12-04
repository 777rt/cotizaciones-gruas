import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ClientsService, Client } from '../../services/clients.service';
import { RutFormatPipe } from '../../../../shared/pipes/rut-format.pipe';
import { AuthService } from '../../../../auth/services/auth.service';

@Component({
    selector: 'app-client-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, RutFormatPipe, MatIconModule],
    template: `
    <div class="sidebar-backdrop" *ngIf="sidebarOpen" (click)="toggleSidebar()"></div>

    <!-- Sidebar Menu -->
    <aside class="sidebar-menu" [class.open]="sidebarOpen">
        <div class="sidebar-header">
            <h2>Menú Admin</h2>
            <button class="close-btn" (click)="toggleSidebar()">×</button>
        </div>
        <nav class="sidebar-nav">
            <ul>
                <li><a (click)="navigateTo('/admin/home')"><span class="icon">🏠</span> Dashboard</a></li>
                <li><a (click)="navigateTo('/usuarios')"><span class="icon">👥</span> Usuarios</a></li>
                <li><a (click)="navigateTo('/clientes')" class="active"><span class="icon">🏢</span> Clientes</a></li>
                <li><a (click)="navigateTo('/equipos')"><span class="icon">🏗️</span> Equipos</a></li>
                <li><a (click)="navigateTo('/cotizaciones')"><span class="icon">📄</span> Cotizaciones</a></li>
                <li class="divider"></li>
                <li><a (click)="navigateTo('/configuracion')"><span class="icon">⚙️</span> Configuración</a></li>
                <li><a (click)="navigateTo('/logs')"><span class="icon">📋</span> Logs del Sistema</a></li>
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
                <span class="icon">🚪</span> Cerrar Sesión
            </button>
        </div>
    </aside>

    <div class="clients-container">
        <header class="page-header">
            <div class="header-left">
                <button class="menu-toggle-btn" (click)="toggleSidebar()" title="Menú">
                    <span class="icon">☰</span>
                </button>
                <div class="header-content">
                    <h1>🏢 Gestión de Clientes</h1>
                    <p>Administra la cartera de clientes</p>
                </div>
            </div>
            <button class="btn-primary" routerLink="/clientes/crear" *ngIf="canEdit">
                <mat-icon>business</mat-icon> Nuevo Cliente
            </button>
        </header>

        <!-- Filters -->
        <section class="filters-section">
            <div class="search-box">
                <span class="search-icon">🔍</span>
                <input type="text" 
                       placeholder="Buscar por nombre, RUT o razón social..." 
                       [(ngModel)]="searchTerm"
                       (input)="onSearch()" />
            </div>
        </section>

        <!-- Loading -->
        <div *ngIf="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Cargando clientes...</p>
        </div>

        <!-- Table -->
        <section class="clients-table" *ngIf="!loading">
            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>RUT</th>
                            <th>Nombre Fantasía</th>
                            <th>Razón Social</th>
                            <th>Contacto</th>
                            <th>Creado por</th>
                            <th>Creado el</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr *ngFor="let client of clients">
                            <td>{{ client.rut | rutFormat }}</td>
                            <td>
                                <div class="client-name">
                                    <strong>{{ client.nombreFantasia }}</strong>
                                    <small>{{ client.ciudad || 'Sin ciudad' }}</small>
                                </div>
                            </td>
                            <td>{{ client.razonSocial }}</td>
                            <td>
                                <div class="contact-info">
                                    <span>{{ client.contactoNombre || '-' }}</span>
                                    <small>{{ client.contactoEmail || '-' }}</small>
                                </div>
                            </td>
                            <td>
                                <ng-container *ngIf="client.creadoPor; else noUser">
                                    {{ client.creadoPor?.nombre }} {{ client.creadoPor?.apellido }}
                                </ng-container>
                                <ng-template #noUser>—</ng-template>
                            </td>
                            <td>{{ client.createdAt | date:'dd-MM-yyyy HH:mm' }}</td>
                            <td>
                                <span [class]="'status-badge ' + client.estado">
                                    {{ client.estado | titlecase }}
                                </span>
                            </td>
                            <td>
                                <div class="actions">
                                    <button class="btn-icon" [routerLink]="['/clientes/editar', client.id]" title="Editar" *ngIf="canEdit">
                                        ✏️
                                    </button>
                                    
                                    <!-- Botón Desactivar (Soft Delete) -->
                                    <button class="btn-icon warning" (click)="deactivateClient(client)" title="Desactivar" 
                                            *ngIf="canEdit && client.estado === 'activo'">
                                        ⚠️
                                    </button>
                                    
                                    <!-- Botón Activar (si está inactivo) -->
                                    <button class="btn-icon success" (click)="activateClient(client)" title="Activar" 
                                            *ngIf="canEdit && client.estado !== 'activo'">
                                        ✅
                                    </button>

                                    <!-- Botón Eliminar (Hard Delete) -->
                                    <button class="btn-icon danger" (click)="deleteClient(client)" title="Eliminar Permanentemente" *ngIf="canDelete">
                                        🗑️
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Pagination -->
            <div class="pagination" *ngIf="total > limit">
                <button class="page-btn" [disabled]="page === 1" (click)="changePage(page - 1)">Anterior</button>
                <span>Página {{ page }} de {{ totalPages }}</span>
                <button class="page-btn" [disabled]="page === totalPages" (click)="changePage(page + 1)">Siguiente</button>
            </div>
        </section>
    </div>
    `,
    styles: [`
        :host { display: block; background: var(--bg-light); min-height: 100vh; padding: 24px; }

        /* Sidebar Styles */
        .sidebar-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: 998;
            animation: fadeIn 0.3s ease;
        }

        .sidebar-menu {
            position: fixed;
            top: 0;
            left: -300px;
            width: 280px;
            height: 100vh;
            background: var(--bg-white);
            box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
            z-index: 999;
            transition: left var(--transition-normal, 0.3s ease);
            display: flex;
            flex-direction: column;
            overflow-y: auto;
        }

        .sidebar-menu.open { left: 0; }

        .sidebar-header {
            padding: 2rem 1.5rem;
            border-bottom: 1px solid var(--border-light);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .sidebar-header h2 { color: var(--text-dark); margin: 0; font-size: 1.5rem; }

        .close-btn {
            background: none;
            border: none;
            color: var(--text-secondary, #374151);
            font-size: 2rem;
            cursor: pointer;
            padding: 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: var(--radius-sm, 4px);
            transition: background var(--transition-fast, 0.2s);
        }

        .close-btn:hover { background: var(--bg-light); color: var(--primary); }

        .sidebar-nav { flex: 1; padding: 1rem 0; }
        .sidebar-nav ul { list-style: none; padding: 0; margin: 0; }
        .sidebar-nav li { margin: 0; }
        .sidebar-nav li.divider { height: 1px; background: var(--border-light); margin: 1rem 0; }

        .sidebar-nav a {
            display: flex;
            align-items: center;
            padding: 1rem 1.5rem;
            color: var(--text-secondary, #374151);
            text-decoration: none;
            transition: all var(--transition-fast, 0.2s);
            cursor: pointer;
            border-left: 3px solid transparent;
        }

        .sidebar-nav a:hover { background: rgba(61, 130, 219, 0.08); color: var(--primary); border-left-color: var(--primary); }
        .sidebar-nav a.active { background: rgba(61, 130, 219, 0.12); color: var(--primary); font-weight: 600; border-left-color: var(--primary); }
        .sidebar-nav .icon { margin-right: 0.75rem; font-size: 1.2rem; color: var(--text-muted); }
        .sidebar-nav a:hover .icon, .sidebar-nav a.active .icon { color: var(--primary); }

        .sidebar-footer { padding: 1.5rem; border-top: 1px solid var(--border-light); }

        .sidebar-footer .user-info {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1rem;
            padding: 0.75rem;
            background: var(--bg-light);
            border-radius: var(--radius-md, 8px);
            border: 1px solid var(--border-light);
        }

        .sidebar-footer .user-info .avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: var(--primary);
            color: var(--text-light);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 1.2rem;
        }

        .sidebar-footer .user-info .details { display: flex; flex-direction: column; color: var(--text-dark); }
        .sidebar-footer .user-info .name { font-weight: 600; font-size: 0.95rem; color: var(--text-dark); }
        .sidebar-footer .user-info .role { font-size: 0.8rem; color: var(--text-muted); }

        .logout-btn {
            width: 100%;
            padding: 0.75rem;
            background: var(--bg-white);
            border: 1px solid var(--border-light);
            color: var(--text-secondary, #374151);
            border-radius: var(--radius-md, 8px);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            transition: all var(--transition-fast, 0.2s);
            font-weight: 500;
        }

        .logout-btn:hover { background: var(--danger-light); border-color: var(--danger); color: var(--danger); }

        /* Menu Toggle Button */
        .menu-toggle-btn {
            background: var(--primary);
            color: var(--text-light);
            border: none;
            padding: 0.75rem 1rem;
            border-radius: var(--radius-md, 8px);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all var(--transition-fast, 0.2s);
            margin-right: 1rem;
        }

        .menu-toggle-btn:hover { background: var(--primary-dark); transform: translateY(-1px); box-shadow: var(--shadow-lg, 0 4px 12px rgba(61, 130, 219, 0.3)); }
        .menu-toggle-btn .icon { font-size: 1.5rem; }
        .header-left { display: flex; align-items: center; }

        /* Main Container */
        .clients-container { max-width: 1400px; margin: 0 auto; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }

        /* Header */
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
        .header-content h1 { font-size: 28px; font-weight: 700; color: var(--text-dark); margin: 0 0 4px 0; }
        .header-content p { color: var(--text-muted); margin: 0; font-size: 14px; }

        .btn-primary {
            background: var(--primary);
            color: var(--text-light);
            border: none;
            padding: 12px 24px;
            border-radius: var(--radius-md, 8px);
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all var(--transition-fast, 0.2s);
            text-decoration: none;
        }

        .btn-primary:hover { background: var(--primary-dark); transform: translateY(-1px); box-shadow: var(--shadow-lg, 0 4px 6px rgba(61, 130, 219, 0.3)); }
        .btn-primary .icon { color: var(--text-light); }
        .btn-primary mat-icon { color: var(--text-light); font-size: 20px; width: 20px; height: 20px; }

        /* Filters */
        .filters-section { background: var(--bg-white); padding: 20px; border-radius: var(--radius-lg, 12px); margin-bottom: 24px; box-shadow: var(--shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.1)); }
        .search-box { position: relative; display: flex; align-items: center; }
        .search-icon { position: absolute; left: 16px; font-size: 18px; color: var(--text-muted); }
        .search-box input { width: 100%; padding: 12px 16px 12px 44px; border: 1px solid var(--border-light); border-radius: var(--radius-md, 8px); font-size: 14px; background: var(--bg-white); }
        .search-box input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(61, 130, 219, 0.15); }

        /* Table */
        .clients-table { background: var(--bg-white); border-radius: var(--radius-lg, 12px); box-shadow: var(--shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.1)); overflow: hidden; }
        .table-responsive { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; }
        thead { background: var(--bg-light); }
        th { text-align: left; padding: 12px 24px; font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; }
        td { padding: 16px 24px; border-top: 1px solid var(--border-light); font-size: 14px; color: var(--text-secondary, #374151); vertical-align: middle; }

        .client-name { display: flex; flex-direction: column; }
        .client-name strong { color: var(--text-dark); font-weight: 600; }
        .client-name small { color: var(--text-muted); font-size: 12px; }
        .contact-info { display: flex; flex-direction: column; }
        .contact-info small { color: var(--text-muted); font-size: 12px; }

        /* Status Badges */
        .status-badge { padding: 4px 12px; border-radius: var(--radius-full, 9999px); font-size: 12px; font-weight: 500; }
        .status-badge.activo { background: var(--success-light); color: var(--success); }
        .status-badge.inactivo { background: var(--danger-light); color: var(--danger); }
        .status-badge.bloqueado { background: var(--bg-light); color: var(--text-muted); }

        /* Actions */
        .actions { display: flex; gap: 8px; }
        .btn-icon { background: var(--bg-white); border: 1px solid var(--border-light); width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all var(--transition-fast, 0.2s); font-size: 14px; }
        .btn-icon:hover { background: var(--bg-light); border-color: var(--border-color); transform: translateY(-1px); }
        .btn-icon.warning:hover { background: var(--warning-light); border-color: var(--warning); color: #d97706; }
        .btn-icon.danger:hover { background: var(--danger-light); border-color: var(--danger); color: var(--danger); }
        .btn-icon.success:hover { background: var(--success-light); border-color: var(--success); color: var(--success); }

        /* Pagination */
        .pagination { display: flex; justify-content: center; align-items: center; gap: 16px; padding: 20px; border-top: 1px solid var(--border-light); }
        .page-btn { padding: 8px 16px; background: var(--bg-white); border: 1px solid var(--border-light); border-radius: 6px; cursor: pointer; font-size: 14px; color: var(--text-secondary, #374151); }
        .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        /* Loading */
        .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 20px; color: var(--text-muted); }
        .spinner { width: 40px; height: 40px; border: 4px solid var(--border-light); border-top: 4px solid var(--primary); border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 16px; }

        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    `]
})
export class ClientListComponent implements OnInit {
    clients: Client[] = [];
    total = 0;
    page = 1;
    limit = 10;
    searchTerm = '';
    loading = false;
    canEdit = false;
    canDelete = false;
    sidebarOpen = false;
    userName = '';
    userRole = '';

    constructor(
        private clientsService: ClientsService,
        private authService: AuthService,
        private cdr: ChangeDetectorRef,
        private router: Router
    ) { }

    ngOnInit() {
        this.loadClients();
        const user = this.authService.currentUserValue;
        this.canEdit = ['administrador', 'comercial'].includes(user?.rol || '');
        this.canDelete = ['administrador', 'comercial'].includes(user?.rol || '');
        this.userName = user?.nombre_usuario || 'Usuario';
        this.userRole = user?.rol || '';
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
        this.sidebarOpen = false;
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    loadClients() {
        this.loading = true;
        this.cdr.markForCheck();
        this.clientsService.getClients(this.page, this.limit, this.searchTerm)
            .subscribe({
                next: (res) => {
                    this.clients = res.data;
                    this.total = res.total;
                    this.loading = false;
                    this.cdr.detectChanges();
                },
                error: (err) => {
                    console.error('Error loading clients', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                }
            });
    }

    onSearch() {
        this.page = 1;
        this.loadClients();
    }

    changePage(newPage: number) {
        this.page = newPage;
        this.loadClients();
    }

    deactivateClient(client: Client) {
        if (confirm(`¿Estás seguro de DESACTIVAR al cliente ${client.nombreFantasia}?`)) {
            this.loading = true;
            this.cdr.markForCheck();
            this.clientsService.updateStatus(client.id, 'inactivo').subscribe({
                next: () => {
                    this.loadClients();
                },
                error: (err) => {
                    console.error('Error deactivating client', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                    alert('Error al desactivar el cliente');
                }
            });
        }
    }

    activateClient(client: Client) {
        if (confirm(`¿Estás seguro de ACTIVAR al cliente ${client.nombreFantasia}?`)) {
            this.loading = true;
            this.cdr.markForCheck();
            this.clientsService.updateStatus(client.id, 'activo').subscribe({
                next: () => {
                    this.loadClients();
                },
                error: (err) => {
                    console.error('Error activating client', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                    alert('Error al activar el cliente');
                }
            });
        }
    }

    deleteClient(client: Client) {
        const msg = `¿Estás seguro de ELIMINAR PERMANENTEMENTE al cliente ${client.nombreFantasia}?\n\nEsta acción NO se puede deshacer.`;
        if (confirm(msg)) {
            this.loading = true;
            this.cdr.markForCheck();
            this.clientsService.deleteClient(client.id).subscribe({
                next: () => {
                    this.loadClients();
                },
                error: (err) => {
                    console.error('Error deleting client', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                    alert('Error al eliminar el cliente. Verifica que no tenga cotizaciones asociadas.');
                }
            });
        }
    }

    get totalPages(): number {
        const perPage = this.limit > 0 ? this.limit : 1;
        return Math.ceil(this.total / perPage);
    }
}
