import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ClientsService, Client } from '../../services/clients.service';
import { RutFormatPipe } from '../../../../shared/pipes/rut-format.pipe';
import { AuthService } from '../../../../auth/services/auth.service';

@Component({
    selector: 'app-client-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, RutFormatPipe],
    template: `
    <div class="clients-container">
        <header class="page-header">
            <div class="header-content">
                <h1>🏢 Gestión de Clientes</h1>
                <p>Administra la cartera de clientes</p>
            </div>
            <button class="btn-primary" routerLink="/clientes/crear" *ngIf="canEdit">
                <span class="icon">➕</span> Nuevo Cliente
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
                                <span [class]="'status-badge ' + client.estado">
                                    {{ client.estado | titlecase }}
                                </span>
                            </td>
                            <td>
                                <div class="actions">
                                    <button class="btn-icon" [routerLink]="['/clientes/editar', client.id]" title="Editar" *ngIf="canEdit">
                                        ✏️
                                    </button>
                                    <button class="btn-icon danger" (click)="deleteClient(client)" title="Desactivar" *ngIf="canDelete">
                                        🚫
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
        .clients-container { padding: 2rem; }
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .header-content h1 { font-size: 1.8rem; color: var(--text-primary); margin: 0; }
        .header-content p { color: var(--text-secondary); margin: 0.5rem 0 0; }
        
        .btn-primary {
            background: var(--primary-color);
            color: white;
            border: none;
            padding: 0.8rem 1.5rem;
            border-radius: 8px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 500;
            transition: all 0.2s;
            text-decoration: none;
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2); }

        .filters-section { margin-bottom: 2rem; background: white; padding: 1rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
        .search-box { display: flex; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.5rem 1rem; }
        .search-box input { border: none; background: transparent; width: 100%; padding: 0.5rem; outline: none; }

        .clients-table { background: white; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); overflow: hidden; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f8fafc; padding: 1rem; text-align: left; font-weight: 600; color: var(--text-secondary); }
        td { padding: 1rem; border-bottom: 1px solid #e2e8f0; color: var(--text-primary); }
        
        .client-name { display: flex; flex-direction: column; }
        .client-name small { color: var(--text-secondary); }
        .contact-info { display: flex; flex-direction: column; }
        .contact-info small { color: var(--text-secondary); }

        .status-badge { padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.85rem; font-weight: 500; }
        .status-badge.activo { background: #dcfce7; color: #166534; }
        .status-badge.inactivo { background: #fee2e2; color: #991b1b; }
        .status-badge.bloqueado { background: #f1f5f9; color: #475569; }

        .actions { display: flex; gap: 0.5rem; }
        .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.2rem; padding: 0.4rem; border-radius: 6px; transition: background 0.2s; }
        .btn-icon:hover { background: #f1f5f9; }

        .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; padding: 1.5rem; }
        .page-btn { padding: 0.5rem 1rem; border: 1px solid #e2e8f0; background: white; border-radius: 6px; cursor: pointer; }
        .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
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

    constructor(
        private clientsService: ClientsService,
        private authService: AuthService
    ) { }

    ngOnInit() {
        this.loadClients();
        const user = this.authService.currentUserValue;
        // Asumiendo que 'administrador' y 'comercial' pueden editar
        this.canEdit = ['administrador', 'comercial'].includes(user?.rol || '');
        this.canDelete = user?.rol === 'administrador';
    }

    loadClients() {
        this.loading = true;
        this.clientsService.getClients(this.page, this.limit, this.searchTerm)
            .subscribe({
                next: (res) => {
                    this.clients = res.data;
                    this.total = res.total;
                    this.loading = false;
                },
                error: () => this.loading = false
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

    deleteClient(client: Client) {
        if (confirm(`¿Estás seguro de desactivar al cliente ${client.nombreFantasia}?`)) {
            this.clientsService.deleteClient(client.id).subscribe(() => {
                this.loadClients();
            });
        }
    }

    get totalPages(): number {
        return Math.ceil(this.total / this.limit);
    }
}
