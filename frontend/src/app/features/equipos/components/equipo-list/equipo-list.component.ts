import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { EquiposService, Equipo, TipoEquipo, EstadoEquipo } from '../../services/equipos.service';
import { AuthService } from '../../../../auth/services/auth.service';

@Component({
  selector: 'app-equipo-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatIconModule],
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
                <li><a (click)="navigateTo('/clientes')"><span class="icon">🏢</span> Clientes</a></li>
                <li><a (click)="navigateTo('/equipos')" class="active"><span class="icon">🏗️</span> Equipos</a></li>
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
            <button class="logout-btn" (click)="logout()">Cerrar sesión</button>
        </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content" [class.sidebar-open]="sidebarOpen">
        <header class="top-header">
            <button class="menu-toggle" (click)="toggleSidebar()">☰</button>
            <h1>Equipos</h1>
            <div class="header-actions">
                <button class="btn-primary" (click)="navigateTo('/equipos/crear')">
                    <span>+</span> Nuevo Equipo
                </button>
            </div>
        </header>

        <section class="content-section">
            <!-- Filtros -->
            <div class="filters-card">
                <div class="filter-row">
                    <div class="filter-group">
                        <label>Buscar</label>
                        <input type="text" [(ngModel)]="searchTerm" placeholder="Nombre o descripción..." (keyup)="onSearch()">
                    </div>
                    <div class="filter-group">
                        <label>Tipo</label>
                        <select [(ngModel)]="selectedTipo" (change)="onFilter()">
                            <option value="">Todos</option>
                            <option *ngFor="let tipo of tipoOptions" [value]="tipo.value">{{ tipo.label }}</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label>Estado</label>
                        <select [(ngModel)]="selectedEstado" (change)="onFilter()">
                            <option value="">Todos</option>
                            <option value="activo">Activo</option>
                            <option value="inactivo">Inactivo</option>
                        </select>
                    </div>
                </div>
            </div>

            <!-- Tabla -->
            <div class="table-card">
                <div class="table-header">
                    <h2>Listado de Equipos</h2>
                    <span class="total-count">Total: {{ total }}</span>
                </div>
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Tipo</th>
                                <th>Altura Máx (m)</th>
                                <th>Capacidad Máx (t)</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr *ngFor="let equipo of equipos">
                                <td>{{ equipo.nombre }}</td>
                                <td>{{ getTipoLabel(equipo.tipo) }}</td>
                                <td>{{ equipo.alturaMax }}</td>
                                <td>{{ equipo.capacidadMax }}</td>
                                <td>
                                    <span class="status-badge" [class.active]="equipo.estado === 'activo'" [class.inactive]="equipo.estado === 'inactivo'">
                                        {{ equipo.estado === 'activo' ? 'Activo' : 'Inactivo' }}
                                    </span>
                                </td>
                                <td>
                                    <button class="btn-icon" (click)="editEquipo(equipo.id)" title="Editar">
                                        ✏️
                                    </button>
                                    <button class="btn-icon" (click)="toggleStatus(equipo)" [title]="equipo.estado === 'activo' ? 'Desactivar' : 'Activar'">
                                        {{ equipo.estado === 'activo' ? '🔴' : '🟢' }}
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div *ngIf="equipos.length === 0" class="no-data">
                        No se encontraron equipos
                    </div>
                </div>

                <!-- Paginación -->
                <div class="pagination" *ngIf="total > 0">
                    <button (click)="previousPage()" [disabled]="currentPage === 1">Anterior</button>
                    <span>Página {{ currentPage }} de {{ totalPages }}</span>
                    <button (click)="nextPage()" [disabled]="currentPage === totalPages">Siguiente</button>
                </div>
            </div>
        </section>
    </main>
  `,
  styleUrls: ['./equipo-list.component.css']
})
export class EquipoListComponent implements OnInit {
  equipos: Equipo[] = [];
  total = 0;
  currentPage = 1;
  pageSize = 10;
  totalPages = 0;
  searchTerm = '';
  selectedTipo = '';
  selectedEstado = '';
  sidebarOpen = false;
  userName = '';
  userRole = '';

  tipoOptions = [
    { value: TipoEquipo.GRUA_TORRE, label: 'Grúa Torre' },
    { value: TipoEquipo.GRUA_MOVIL, label: 'Grúa Móvil' },
    { value: TipoEquipo.GRUA_PUENTE, label: 'Grúa Puente' },
    { value: TipoEquipo.MONTACARGAS, label: 'Montacargas' },
    { value: TipoEquipo.OTRO, label: 'Otro' }
  ];

  constructor(
    private equiposService: EquiposService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadEquipos();
    this.loadUserData();
  }

  loadEquipos(): void {
    this.equiposService.findAll(
      this.currentPage,
      this.pageSize,
      this.searchTerm,
      this.selectedTipo,
      this.selectedEstado
    ).subscribe(response => {
      this.equipos = response.data;
      this.total = response.total;
      this.totalPages = Math.ceil(this.total / this.pageSize);
    });
  }

  loadUserData(): void {
    const user = this.authService.currentUserValue;
    if (user) {
      this.userName = user.nombre || user.email || 'Usuario';
      this.userRole = user.rol || 'Sin rol';
    }
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadEquipos();
  }

  onFilter(): void {
    this.currentPage = 1;
    this.loadEquipos();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadEquipos();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadEquipos();
    }
  }

  editEquipo(id: number): void {
    this.router.navigate(['/equipos/editar', id]);
  }

  toggleStatus(equipo: Equipo): void {
    const nuevoEstado = equipo.estado === EstadoEquipo.ACTIVO ? EstadoEquipo.INACTIVO : EstadoEquipo.ACTIVO;
    this.equiposService.changeStatus(equipo.id, nuevoEstado).subscribe(() => {
      this.loadEquipos();
    });
  }

  getTipoLabel(tipo: TipoEquipo): string {
    const option = this.tipoOptions.find(opt => opt.value === tipo);
    return option ? option.label : tipo;
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }
}
