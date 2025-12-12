import { Component, OnInit, ChangeDetectorRef, HostListener, ElementRef, Renderer2 } from '@angular/core';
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
    <!-- Sidebar Menu - Fijo y siempre visible -->
    <aside class="sidebar-menu" [class.open]="sidebarOpen">
        <div class="sidebar-header">
            <h2>Menú Admin</h2>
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
                <mat-icon>logout</mat-icon> Cerrar Sesión
            </button>
        </div>
    </aside>
    <div class="sidebar-backdrop" *ngIf="sidebarOpen" (click)="toggleSidebar()"></div>

    <div class="main-content-wrapper">
        <div class="clients-container">
        <header class="page-header">
            <div class="header-left">
                <button class="menu-toggle-btn" (click)="toggleSidebar()" title="Menú">
                    <mat-icon>menu</mat-icon>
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
                                <div class="actions-wrapper">
                                    <!-- Quick Actions Dropdown -->
                                    <div class="quick-actions-dropdown">
                                        <button class="btn-actions" (click)="toggleActionsMenu(client.id, $event)" title="Acciones Rápidas">
                                            <mat-icon>more_vert</mat-icon>
                                        </button>
                                        
                                        <div class="actions-menu" *ngIf="activeMenuId === client.id">
                                            <button class="action-item" (click)="viewProfile(client)" title="Ver Perfil">
                                                <mat-icon>person</mat-icon>
                                                <span>Ver Perfil</span>
                                            </button>
                                            
                                            <button class="action-item" (click)="contactClient(client)" 
                                                    [disabled]="!client.contactoEmail && !client.email" 
                                                    title="Contactar por Email">
                                                <mat-icon>email</mat-icon>
                                                <span>Contactar</span>
                                            </button>
                                            
                                            <button class="action-item" (click)="viewTransactions(client)" title="Ver Transacciones">
                                                <mat-icon>receipt_long</mat-icon>
                                                <span>Ver Transacciones</span>
                                            </button>
                                            
                                            <div class="divider"></div>
                                            
                                            <button class="action-item warning" 
                                                    (click)="toggleAccountStatus(client)" 
                                                    *ngIf="canEdit"
                                                    [title]="client.estado === 'activo' ? 'Suspender Cuenta' : 'Activar Cuenta'">
                                                <mat-icon>{{ client.estado === 'activo' ? 'block' : 'check_circle' }}</mat-icon>
                                                <span>{{ client.estado === 'activo' ? 'Suspender' : 'Activar' }}</span>
                                            </button>
                                            
                                            <button class="action-item" (click)="exportClientInfo(client)" title="Exportar Información">
                                                <mat-icon>download</mat-icon>
                                                <span>Exportar Info</span>
                                            </button>
                                            
                                            <div class="divider" *ngIf="canDelete"></div>
                                            
                                            <button class="action-item danger" 
                                                    (click)="deleteClient(client)" 
                                                    *ngIf="canDelete"
                                                    title="Eliminar Permanentemente">
                                                <mat-icon>delete_forever</mat-icon>
                                                <span>Eliminar</span>
                                            </button>
                                        </div>
                                    </div>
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
            background: var(--bg-light);
        }

        /* Sidebar Styles - Fijo */
        .sidebar-menu {
            position: fixed;
            top: 0;
            left: 0;
            width: 280px;
            height: 100vh;
            background: var(--bg-white);
            box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
            z-index: 999;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
        }

        .sidebar-backdrop { display: none; }
        
        .menu-toggle-btn {
            display: none;
            background: #3b82f6; 
            color: white; 
            border: none;
            width: 44px; 
            height: 44px; 
            border-radius: 8px; 
            cursor: pointer;
            align-items: center; 
            justify-content: center;
            margin-right: 12px;
        }

        /* Responsive */
        @media (max-width: 768px) {
            .main-content-wrapper { margin-left: 0; width: 100%; padding: 16px; }
            /* Sidebar hidden by default on mobile */
             .sidebar-menu { transform: translateX(-100%); transition: transform 0.3s ease; }
             .sidebar-menu.open { transform: translateX(0); }
             .sidebar-backdrop {
                display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0, 0, 0, 0.5); z-index: 998;
             }
             .menu-toggle-btn { display: flex !important; }
        }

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

        .sidebar-nav a:hover { background: rgba(71, 101, 162, 0.08); color: var(--primary); border-left-color: var(--primary); }
        .sidebar-nav a.active { background: rgba(71, 101, 162, 0.12); color: var(--primary); font-weight: 600; border-left-color: var(--primary); }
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
        /* Menu Toggle Button */
        /* Menu Toggle Button */
        .menu-toggle-btn {
            display: none !important; /* Hidden by default */
            background: var(--primary);
            color: var(--text-light);
            border: none;
            padding: 0.75rem 1rem;
            border-radius: var(--radius-md, 8px);
            cursor: pointer;
            align-items: center;
            justify-content: center;
            transition: all var(--transition-fast, 0.2s);
            margin-right: 1rem;
        }
        @media (max-width: 768px) {
            .menu-toggle-btn { display: flex !important; }
        }

        .menu-toggle-btn:hover { background: var(--primary-dark); transform: translateY(-1px); box-shadow: var(--shadow-lg, 0 4px 12px rgba(71, 101, 162, 0.3)); }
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

        .btn-primary:hover { background: var(--primary-dark); transform: translateY(-1px); box-shadow: var(--shadow-lg, 0 4px 6px rgba(71, 101, 162, 0.3)); }
        .btn-primary .icon { color: var(--text-light); }
        .btn-primary mat-icon { color: var(--text-light); font-size: 20px; width: 20px; height: 20px; }

        /* Filters */
        .filters-section { background: var(--bg-white); padding: 20px; border-radius: var(--radius-lg, 12px); margin-bottom: 24px; box-shadow: var(--shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.1)); }
        .search-box { position: relative; display: flex; align-items: center; }
        .search-icon { position: absolute; left: 16px; font-size: 18px; color: var(--text-muted); }
        .search-box input { width: 100%; padding: 12px 16px 12px 44px; border: 1px solid var(--border-light); border-radius: var(--radius-md, 8px); font-size: 14px; background: var(--bg-white); }
        .search-box input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(71, 101, 162, 0.15); }

        /* Table */
        .clients-table { background: var(--bg-white); border-radius: var(--radius-lg, 12px); box-shadow: var(--shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.1)); overflow: visible; }
        .table-responsive { overflow-x: auto; overflow-y: visible; }
        table { width: 100%; border-collapse: collapse; }
        thead { background: var(--bg-light); }
        th { text-align: left; padding: 12px 24px; font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; }
        td { padding: 16px 24px; border-top: 1px solid var(--border-light); font-size: 14px; color: var(--text-secondary, #374151); vertical-align: middle; position: relative; }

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

        /* Quick Actions Dropdown */
        .actions-wrapper { 
            position: relative; 
            z-index: 1;
        }
        
        .quick-actions-dropdown { 
            position: relative; 
            display: inline-block; 
        }
        
        .btn-actions {
            background: var(--bg-white);
            border: 1px solid var(--border-light);
            width: 36px;
            height: 36px;
            border-radius: 8px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all var(--transition-fast, 0.2s);
            color: var(--text-secondary);
            position: relative;
            z-index: 1;
        }
        
        .btn-actions:hover {
            background: var(--primary);
            border-color: var(--primary);
            color: white;
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(71, 101, 162, 0.2);
        }
        
        .btn-actions mat-icon {
            font-size: 20px;
            width: 20px;
            height: 20px;
        }
        
        /* Menu positioned to show upwards */
        .actions-menu {
            position: fixed;
            background: var(--bg-white);
            border: 1px solid var(--border-light);
            border-radius: 12px;
            box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.12), 0 4px 16px rgba(0, 0, 0, 0.08);
            min-width: 220px;
            max-width: 280px;
            z-index: 10000;
            animation: slideUpFade 0.2s ease-out;
            transform-origin: bottom right;
        }
        
        @keyframes slideUpFade {
            from {
                opacity: 0;
                transform: translateY(10px) scale(0.95);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
        
        .action-item {
            width: 100%;
            padding: 12px 16px;
            background: none;
            border: none;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: all var(--transition-fast, 0.2s);
            color: var(--text-secondary);
            font-size: 14px;
            font-weight: 500;
            text-align: left;
        }
        
        .action-item mat-icon {
            font-size: 20px;
            width: 20px;
            height: 20px;
            color: var(--text-muted);
            transition: color var(--transition-fast, 0.2s);
        }
        
        .action-item:hover {
            background: var(--bg-light);
            color: var(--primary);
        }
        
        .action-item:hover mat-icon {
            color: var(--primary);
        }
        
        .action-item.warning:hover {
            background: var(--warning-light);
            color: var(--warning);
        }
        
        .action-item.warning:hover mat-icon {
            color: var(--warning);
        }
        
        .action-item.danger:hover {
            background: var(--danger-light);
            color: var(--danger);
        }
        
        .action-item.danger:hover mat-icon {
            color: var(--danger);
        }
        
        .action-item:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        
        .action-item:disabled:hover {
            background: none;
            color: var(--text-secondary);
        }
        
        .actions-menu .divider {
            height: 1px;
            background: var(--border-light);
            margin: 4px 0;
        }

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
    activeMenuId: number | null = null;

    constructor(
        private clientsService: ClientsService,
        private authService: AuthService,
        private cdr: ChangeDetectorRef,
        private router: Router,
        private elementRef: ElementRef,
        private renderer: Renderer2
    ) { }

    ngOnInit() {
        this.loadClients();
        const user = this.authService.currentUserValue;
        this.canEdit = ['administrador', 'comercial'].includes(user?.rol || '');
        this.canDelete = ['administrador', 'comercial'].includes(user?.rol || '');
        this.userName = user?.nombre_usuario || 'Usuario';
        this.userRole = user?.rol || '';
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        const target = event.target as HTMLElement;
        if (!target.closest('.quick-actions-dropdown')) {
            this.activeMenuId = null;
        }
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
                    this.activeMenuId = null;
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

    // Quick Actions Methods
    toggleActionsMenu(clientId: number, event?: MouseEvent) {
        if (this.activeMenuId === clientId) {
            this.activeMenuId = null;
            return;
        }

        this.activeMenuId = clientId;

        // Wait for the menu to be rendered
        setTimeout(() => {
            const button = event?.target as HTMLElement;
            const buttonElement = button?.closest('.btn-actions') as HTMLElement;
            const menu = this.elementRef.nativeElement.querySelector('.actions-menu') as HTMLElement;

            if (buttonElement && menu) {
                const buttonRect = buttonElement.getBoundingClientRect();

                // Position menu above the button, aligned to the right
                const menuTop = buttonRect.top - menu.offsetHeight - 8;
                const menuLeft = buttonRect.right - menu.offsetWidth;

                this.renderer.setStyle(menu, 'top', `${menuTop}px`);
                this.renderer.setStyle(menu, 'left', `${menuLeft}px`);
            }
        }, 0);
    }

    viewProfile(client: Client) {
        this.activeMenuId = null;
        this.router.navigate(['/clientes/editar', client.id]);
    }

    contactClient(client: Client) {
        this.activeMenuId = null;
        const email = client.contactoEmail || client.email;
        if (email) {
            const subject = encodeURIComponent(`Contacto - ${client.nombreFantasia}`);
            const body = encodeURIComponent(`Estimado/a ${client.contactoNombre || 'Cliente'},\n\n`);
            window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
        } else {
            alert('Este cliente no tiene un email registrado.');
        }
    }

    viewTransactions(client: Client) {
        this.activeMenuId = null;
        // TODO: Implementar navegación a transacciones/cotizaciones del cliente
        alert(`Función "Ver Transacciones" para ${client.nombreFantasia} estará disponible próximamente.\n\nAquí podrás ver:\n- Cotizaciones\n- Proyectos\n- Historial de servicios`);
    }

    toggleAccountStatus(client: Client) {
        this.activeMenuId = null;
        if (client.estado === 'activo') {
            this.deactivateClient(client);
        } else {
            this.activateClient(client);
        }
    }

    exportClientInfo(client: Client) {
        this.activeMenuId = null;

        // Prepare client data for export
        const exportData = {
            informacionBasica: {
                rut: client.rut,
                nombreFantasia: client.nombreFantasia,
                razonSocial: client.razonSocial,
                giro: client.giro || 'N/A',
                estado: client.estado
            },
            contacto: {
                email: client.email || 'N/A',
                telefono: client.telefono || 'N/A',
                nombreContacto: client.contactoNombre || 'N/A',
                emailContacto: client.contactoEmail || 'N/A',
                telefonoContacto: client.contactoTelefono || 'N/A'
            },
            ubicacion: {
                direccion: client.direccion || 'N/A',
                comuna: client.comuna || 'N/A',
                ciudad: client.ciudad || 'N/A',
                region: client.region || 'N/A'
            },
            auditoria: {
                creadoPor: client.creadoPor ? `${client.creadoPor.nombre} ${client.creadoPor.apellido}` : 'N/A',
                fechaCreacion: client.createdAt,
                ultimaActualizacion: client.updatedAt
            },
            exportadoEl: new Date().toISOString(),
            exportadoPor: this.userName
        };

        // Create and download JSON file
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = window.URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `cliente_${client.rut}_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        window.URL.revokeObjectURL(url);

        alert(`Información de ${client.nombreFantasia} exportada exitosamente.`);
    }

    get totalPages(): number {
        const perPage = this.limit > 0 ? this.limit : 1;
        return Math.ceil(this.total / perPage);
    }
}
