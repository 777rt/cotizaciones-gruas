import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { EquiposService, Equipo, TipoEquipo, EstadoEquipo } from '../../services/equipos.service';
import { AuthService } from '../../../../auth/services/auth.service';

import { EquipoConfiguracionViewComponent } from '../equipo-configuracion-view/equipo-configuracion-view.component';
import { MatDialog } from '@angular/material/dialog';
import { CertificadoFormDialogComponent } from '../certificado-form-dialog/certificado-form-dialog.component';
import { EquipoMantenimiento, EstadoMantenimiento as MaintenanceStatus } from '../../services/equipos.service';

@Component({
  selector: 'app-equipo-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatIconModule, EquipoConfiguracionViewComponent, DragDropModule],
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
                <button class="btn-secondary" (click)="navigateTo('/equipos/disponibilidad')">
                    <mat-icon>map</mat-icon> Disponibilidad y Ubicación
                </button>
                <button class="btn-primary" (click)="navigateTo('/equipos/crear')">
                    <mat-icon>add</mat-icon> Nuevo Equipo
                </button>
            </div>
        </header>

        <!-- Mensaje de alerta -->
        <div class="alert" *ngIf="alertMessage" [class.success]="alertType === 'success'" [class.error]="alertType === 'error'">
            {{ alertMessage }}
            <button class="alert-close" (click)="closeAlert()">×</button>
        </div>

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
                            <option *ngFor="let estado of estadoOptions" [value]="estado.value">{{ estado.label }}</option>
                        </select>
                    </div>
                    <div class="filter-actions">
                        <button class="btn-secondary" (click)="clearFilters()">Limpiar Filtros</button>
                    </div>
                </div>
            </div>

            <!-- Tabla -->
            <div class="table-card">
                <div class="table-header">
                    <h2>Listado de Equipos</h2>
                    <span class="total-count">Total: {{ total }}</span>
                </div>
                <div class="loading" *ngIf="loading">Cargando equipos...</div>
                <div class="table-container" *ngIf="!loading">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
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
                                <td>{{ equipo.id }}</td>
                                <td class="nombre-cell">{{ equipo.nombre }}</td>
                                <td>
                                    <span class="tipo-badge" [class]="'tipo-' + equipo.tipo.toLowerCase()">
                                        {{ getTipoLabel(equipo.tipo) }}
                                    </span>
                                </td>
                                <td class="number">{{ equipo.alturaMax | number:'1.2-2' }} m</td>
                                <td class="number">{{ equipo.capacidadMax | number:'1.2-2' }} t</td>
                                <td>
                                    <span class="status-badge" [class]="'status-' + equipo.estado.toLowerCase()">
                                        {{ getEstadoLabel(equipo.estado) }}
                                    </span>
                                </td>
                                <td class="actions-cell">
                                    <button class="btn-icon btn-view" (click)="viewEquipo(equipo)" title="Ver Detalles">
                                        <mat-icon>visibility</mat-icon>
                                    </button>
                                    <button class="btn-icon btn-maintenance" (click)="openMaintenanceModal(equipo)" title="Mantenimientos">
                                        <mat-icon>build</mat-icon>
                                    </button>
                                    <button class="btn-icon btn-edit" (click)="editEquipo(equipo.id)" title="Editar">
                                        <mat-icon>edit</mat-icon>
                                    </button>
                                    <button class="btn-icon btn-status" (click)="toggleStatus(equipo)" 
                                            [title]="equipo.estado === 'OPERATIVA' ? 'Dar de Baja' : 'Activar'"
                                            [class.active]="equipo.estado === 'OPERATIVA'">
                                        <mat-icon>{{ equipo.estado === 'OPERATIVA' ? 'toggle_on' : 'toggle_off' }}</mat-icon>
                                    </button>
                                    <button class="btn-icon btn-delete" (click)="confirmDelete(equipo)" title="Eliminar">
                                        <mat-icon>delete</mat-icon>
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div *ngIf="equipos.length === 0" class="no-data">
                        <mat-icon>construction</mat-icon>
                        <p>No se encontraron equipos</p>
                        <button class="btn-primary" (click)="navigateTo('/equipos/crear')">Crear Primer Equipo</button>
                    </div>
                </div>

                <!-- Paginación -->
                <div class="pagination" *ngIf="total > 0">
                    <div class="pagination-info">
                        Mostrando {{ (currentPage - 1) * pageSize + 1 }} - {{ Math.min(currentPage * pageSize, total) }} de {{ total }}
                    </div>
                    <div class="pagination-controls">
                        <button (click)="previousPage()" [disabled]="currentPage === 1">
                            <mat-icon>chevron_left</mat-icon>
                        </button>
                        <span class="page-numbers">
                            <button *ngFor="let page of getPageNumbers()" 
                                    [class.active]="page === currentPage"
                                    (click)="goToPage(page)">{{ page }}</button>
                        </span>
                        <button (click)="nextPage()" [disabled]="currentPage === totalPages">
                            <mat-icon>chevron_right</mat-icon>
                        </button>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- Modal de Mantenimientos (Kanban) -->
    <div class="modal-backdrop" *ngIf="showMaintenanceModal" (click)="closeMaintenanceModal()"></div>
    <div class="modal modal-xl" *ngIf="showMaintenanceModal && selectedEquipo">
        <div class="modal-header maintenance-header">
            <div class="header-content">
                <mat-icon class="header-icon">build_circle</mat-icon>
                <div>
                    <h3>Gestión de Mantenimientos</h3>
                    <span class="subtitle">{{ selectedEquipo.nombre }} | {{ getTipoLabel(selectedEquipo.tipo) }}</span>
                </div>
            </div>
            <button class="modal-close" (click)="closeMaintenanceModal()">×</button>
        </div>
        <div class="modal-body maintenance-body">
             <div class="kanban-section">
                <div class="kanban-actions">
                     <div class="stats-summary">
                        <div class="stat-pill pending">
                            <span class="dot"></span> {{ getMantenimientosByEstado('PENDIENTE').length }} Pendientes
                        </div>
                        <div class="stat-pill process">
                            <span class="dot"></span> {{ getMantenimientosByEstado('EN_CURSO').length }} En Proceso
                        </div>
                     </div>
                    <button class="btn-primary" (click)="addMantenimiento()">
                        <mat-icon>add_circle</mat-icon> Nuevo Mantenimiento
                    </button>
                </div>
                
                <div class="kanban-board premium-board" cdkDropListGroup>
                    <!-- Column: Pendiente -->
                    <div class="kanban-column">
                        <div class="column-header-card status-pendiente">
                            <div class="col-title">Pendiente</div>
                            <div class="col-count">{{ getMantenimientosByEstado('PENDIENTE').length }}</div>
                        </div>
                        <div class="kanban-items" cdkDropList [cdkDropListData]="getMantenimientosByEstado('PENDIENTE')" (cdkDropListDropped)="onDrop($event, 'PENDIENTE')">
                            <div class="kanban-card premium-card" *ngFor="let item of getMantenimientosByEstado('PENDIENTE')" cdkDrag [cdkDragData]="item">
                                <div class="card-status-line pending"></div>
                                <div class="card-content">
                                    <div class="card-top">
                                        <div class="card-type-badge">{{ item.tipo }}</div>
                                        <div class="card-id">#{{ item.id }}</div>
                                    </div>
                                    <div class="card-desc">{{ item.titulo || item.observaciones }}</div>
                                    <div class="card-footer">
                                        <div class="date-tag" [class.warning]="isOverdue(item.fechaProgramada)">
                                            <mat-icon>event</mat-icon> {{ item.fechaProgramada | date:'dd/MM/yyyy' }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="empty-column-state" *ngIf="getMantenimientosByEstado('PENDIENTE').length === 0">
                                No hay mantenimientos pendientes
                            </div>
                        </div>
                    </div>

                    <!-- Column: En Proceso -->
                    <div class="kanban-column">
                        <div class="column-header-card status-proceso">
                            <div class="col-title">En Proceso</div>
                            <div class="col-count">{{ getMantenimientosByEstado('EN_CURSO').length }}</div>
                        </div>
                        <div class="kanban-items" cdkDropList [cdkDropListData]="getMantenimientosByEstado('EN_CURSO')" (cdkDropListDropped)="onDrop($event, 'EN_CURSO')">
                            <div class="kanban-card premium-card" *ngFor="let item of getMantenimientosByEstado('EN_CURSO')" cdkDrag [cdkDragData]="item">
                                <div class="card-status-line process"></div>
                                <div class="card-content">
                                    <div class="card-top">
                                        <span class="card-type-badge">{{ item.tipo }}</span>
                                        <span class="card-id">#{{ item.id }}</span>
                                    </div>
                                    <div class="card-desc" *ngIf="item.observaciones">{{ item.observaciones }}</div>
                                    <div class="card-footer">
                                        <div class="date-tag">
                                            <mat-icon>calendar_today</mat-icon>
                                            {{ item.fechaProgramada | date:'dd MMM yyyy' }}
                                        </div>
                                    </div>
                            </div>
                            </div>
                            <div class="empty-column-state" *ngIf="getMantenimientosByEstado('EN_CURSO').length === 0">
                                Nada en proceso
                            </div>
                         </div>
                    </div>

                    <!-- Columna Completado -->
                    <div class="kanban-column">
                        <div class="column-header-card status-completado">
                            <div class="col-title">Completado</div>
                            <div class="col-count">{{ getMantenimientosByEstado('COMPLETADO').length }}</div>
                        </div>
                         <div class="kanban-items" cdkDropList [cdkDropListData]="getMantenimientosByEstado('COMPLETADO')" (cdkDropListDropped)="onDrop($event, 'COMPLETADO')">
                            <div class="kanban-card premium-card completed" *ngFor="let item of getMantenimientosByEstado('COMPLETADO')" cdkDrag [cdkDragData]="item">
                                <div class="card-status-line completed"></div>
                                <div class="card-content">
                                    <div class="card-top">
                                        <span class="card-type-badge">{{ item.tipo }}</span>
                                        <mat-icon class="check-icon">check_circle</mat-icon>
                                    </div>
                                    <div class="card-footer">
                                        <div class="date-tag">
                                            <mat-icon>event_available</mat-icon>
                                            {{ item.fechaRealizada | date:'dd MMM yyyy' }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div class="kanban-card premium-card overdue" *ngFor="let item of getMantenimientosByEstado('VENCIDO')" cdkDrag [cdkDragData]="item">
                                <div class="card-status-line overdue"></div>
                                <div class="card-content">
                                    <div class="card-top">
                                        <span class="card-type-badge warning">VENCIDO</span>
                                        <mat-icon class="warning-icon">warning</mat-icon>
                                    </div>
                                    <div class="card-desc">{{ item.tipo }}</div>
                                    <div class="card-footer">
                                        <div class="date-tag warning">
                                            <mat-icon>event_busy</mat-icon>
                                            {{ item.fechaProgramada | date:'dd MMM yyyy' }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <div class="modal" *ngIf="showDeleteModal">
        <div class="modal-header">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close" (click)="cancelDelete()">×</button>
        </div>
        <div class="modal-body">
            <p>¿Está seguro que desea eliminar el equipo <strong>{{ equipoToDelete?.nombre }}</strong>?</p>
            <p class="warning">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" (click)="cancelDelete()">Cancelar</button>
            <button class="btn-danger" (click)="deleteEquipo()" [disabled]="deleting">
                {{ deleting ? 'Eliminando...' : 'Eliminar' }}
            </button>
        </div>
    </div>

    <!-- Modal de Detalles -->
    <div class="modal-backdrop" *ngIf="showDetailModal" (click)="closeDetailModal()"></div>
    <div class="modal modal-lg" *ngIf="showDetailModal && selectedEquipo">
        <div class="modal-header">
            <h3>Detalles del Equipo</h3>
            <button class="modal-close" (click)="closeDetailModal()">×</button>
        </div>
        <div class="modal-body">
            <div class="detail-grid">
                <div class="detail-item">
                    <label>ID</label>
                    <span>{{ selectedEquipo.id }}</span>
                </div>
                <div class="detail-item">
                    <label>Nombre</label>
                    <span>{{ selectedEquipo.nombre }}</span>
                </div>
                <div class="detail-item">
                    <label>Tipo</label>
                    <span class="tipo-badge" [class]="'tipo-' + selectedEquipo.tipo.toLowerCase()">
                        {{ getTipoLabel(selectedEquipo.tipo) }}
                    </span>
                </div>
                <div class="detail-item">
                    <label>Estado</label>
                    <span class="status-badge" [class]="'status-' + selectedEquipo.estado.toLowerCase()">
                        {{ getEstadoLabel(selectedEquipo.estado) }}
                    </span>
                </div>
                <div class="detail-item">
                    <label>Altura Máxima</label>
                    <span>{{ selectedEquipo.alturaMax | number:'1.2-2' }} metros</span>
                </div>
                <div class="detail-item">
                    <label>Capacidad Máxima</label>
                    <span>{{ selectedEquipo.capacidadMax | number:'1.2-2' }} toneladas</span>
                </div>
                <div class="detail-item full-width" *ngIf="selectedEquipo.descripcion">
                    <label>Descripción</label>
                    <span>{{ selectedEquipo.descripcion }}</span>
                </div>
                <div class="detail-item">
                    <label>Fecha Creación</label>
                    <span>{{ selectedEquipo.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <div class="detail-item">
                    <label>Última Actualización</label>
                    <span>{{ selectedEquipo.updatedAt | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <div class="detail-item" *ngIf="selectedEquipo.creadoPor">
                    <label>Creado Por</label>
                    <span>{{ selectedEquipo.creadoPor.nombre || 'N/A' }} {{ selectedEquipo.creadoPor.apellido || '' }}</span>
                </div>
            </div>

            <!-- Sección de Configuración Técnica -->
            <div class="config-section">
                <h3>Configuración Técnica</h3>
                <app-equipo-configuracion-view [equipoId]="selectedEquipo.id"></app-equipo-configuracion-view>
            </div>

            <!-- Kanban de Mantenimiento -->
            <div class="kanban-section">
                <div class="kanban-header">
                    <h3>Mantenimientos y Certificaciones</h3>
                    <button class="btn-primary btn-sm" (click)="addMantenimiento()">
                        <mat-icon>add</mat-icon> Nuevo
                    </button>
                </div>
                <div class="kanban-board">
                    <div class="kanban-column">
                        <div class="column-header status-pendiente">Pendiente</div>
                        <div class="kanban-items">
                            <div class="kanban-card" *ngFor="let item of getMantenimientosByEstado('PENDIENTE')" (click)="editMantenimiento(item)">
                                <div class="card-type" [class]="item.tipo">{{ item.tipo }}</div>
                                <div class="card-date" *ngIf="item.fechaProgramada">Prog: {{ item.fechaProgramada | date:'dd/MM' }}</div>
                                <div class="card-obs" *ngIf="item.observaciones">{{ item.observaciones }}</div>
                            </div>
                        </div>
                    </div>
                    <div class="kanban-column">
                        <div class="column-header status-proceso">En Proceso</div>
                         <div class="kanban-items">
                            <div class="kanban-card" *ngFor="let item of getMantenimientosByEstado('EN_CURSO')" (click)="editMantenimiento(item)">
                                <div class="card-type" [class]="item.tipo">{{ item.tipo }}</div>
                                <div class="card-date" *ngIf="item.fechaProgramada">Prog: {{ item.fechaProgramada | date:'dd/MM' }}</div>
                            </div>
                         </div>
                    </div>
                    <div class="kanban-column">
                        <div class="column-header status-completado">Completado/Vencido</div>
                         <div class="kanban-items">
                            <div class="kanban-card" *ngFor="let item of getMantenimientosByEstado('COMPLETADO')" (click)="editMantenimiento(item)">
                                <div class="card-type" [class]="item.tipo">{{ item.tipo }}</div>
                                <div class="card-date" *ngIf="item.fechaRealizada">Real: {{ item.fechaRealizada | date:'dd/MM' }}</div>
                            </div>
                             <div class="kanban-card overdue" *ngFor="let item of getMantenimientosByEstado('VENCIDO')" (click)="editMantenimiento(item)">
                                <div class="card-type" [class]="item.tipo">{{ item.tipo }}</div>
                                <div class="card-date">Vencido: {{ item.fechaProgramada | date:'dd/MM' }}</div>
                            </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" (click)="closeDetailModal()">Cerrar</button>
            <button class="btn-primary" (click)="editEquipo(selectedEquipo.id); closeDetailModal()">
                <mat-icon>edit</mat-icon> Editar Equipo
            </button>
        </div>
    </div>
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
  loading = false;

  // Alertas
  alertMessage = '';
  alertType: 'success' | 'error' = 'success';

  // Modal de eliminación
  showDeleteModal = false;
  equipoToDelete: Equipo | null = null;
  deleting = false;

  // Kanban
  mantenimientos: EquipoMantenimiento[] = [];

  // Modal de detalles
  showDetailModal = false;
  selectedEquipo: Equipo | null = null;

  // Modal de Mantenimiento
  showMaintenanceModal = false;

  // Exponer Math para el template
  Math = Math;

  tipoOptions = [
    { value: TipoEquipo.GRUA_TORRE, label: 'Grúa Torre' },
    { value: TipoEquipo.GRUA_MOVIL, label: 'Grúa Móvil' },
    { value: TipoEquipo.PLUMA, label: 'Pluma' },
    { value: TipoEquipo.EQUIPO_APOYO, label: 'Equipo de Apoyo' },
    { value: TipoEquipo.OTRO, label: 'Otro' }
  ];

  estadoOptions = [
    { value: EstadoEquipo.OPERATIVA, label: 'Operativa' },
    { value: EstadoEquipo.MANTENCION, label: 'Mantención' },
    { value: EstadoEquipo.FUERA_SERVICIO, label: 'Fuera de Servicio' },
    { value: EstadoEquipo.BAJA, label: 'Baja' }
  ];

  constructor(
    private equiposService: EquiposService,
    private router: Router,
    private authService: AuthService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadEquipos();
    this.loadUserData();
  }

  loadEquipos(): void {
    this.loading = true;
    this.equiposService.findAll(
      this.currentPage,
      this.pageSize,
      this.searchTerm,
      this.selectedTipo,
      this.selectedEstado
    ).subscribe({
      next: response => {
        this.equipos = response.data;
        this.total = response.total;
        this.totalPages = Math.ceil(this.total / this.pageSize);
        this.loading = false;
      },
      error: err => {
        console.error('Error loading equipos', err);
        this.showAlert('Error al cargar los equipos', 'error');
        this.loading = false;
      }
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

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedTipo = '';
    this.selectedEstado = '';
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

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadEquipos();
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    let end = Math.min(this.totalPages, start + maxPages - 1);

    if (end - start < maxPages - 1) {
      start = Math.max(1, end - maxPages + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  viewEquipo(equipo: Equipo): void {
    this.selectedEquipo = equipo;
    this.showDetailModal = true;
    this.loadMantenimientos(equipo.id);
  }

  loadMantenimientos(equipoId: number) {
    this.equiposService.getMantenimientos(equipoId).subscribe({
      next: data => this.mantenimientos = data,
      error: err => console.error(err)
    });
  }

  getMantenimientosByEstado(status: string): EquipoMantenimiento[] {
    if (status === 'COMPLETADO') {
      // Return both completed and others if needed, but here filtering exact
      return this.mantenimientos.filter(m => m.estado === 'COMPLETADO');
    }
    return this.mantenimientos.filter(m => m.estado === status);
  }

  isOverdue(fecha: string | undefined): boolean {
    if (!fecha) return false;
    const today = new Date();
    const programmedDate = new Date(fecha);
    return programmedDate < today;
  }

  onDrop(event: CdkDragDrop<EquipoMantenimiento[]>, newStatus: string) {
    const item = event.item.data as EquipoMantenimiento;

    // Si el estado no cambió, no hacer nada
    if (item.estado === newStatus) {
      return;
    }

    // Actualizar el estado del mantenimiento
    const updateData = { estado: newStatus as any };

    this.equiposService.updateMantenimiento(item.id, updateData).subscribe({
      next: () => {
        // Recargar los mantenimientos para reflejar el cambio
        if (this.selectedEquipo) {
          this.loadMantenimientos(this.selectedEquipo.id);
        }
        this.showAlert(`Mantenimiento movido a ${this.getMantenimientoEstadoLabel(newStatus)}`, 'success');
      },
      error: (error) => {
        console.error('Error al actualizar mantenimiento:', error);
        this.showAlert('Error al mover el mantenimiento', 'error');
      }
    });
  }

  getMantenimientoEstadoLabel(estado: string): string {
    const labels: { [key: string]: string } = {
      'PENDIENTE': 'Pendiente',
      'EN_CURSO': 'En Curso',
      'COMPLETADO': 'Completado',
      'VENCIDO': 'Vencido'
    };
    return labels[estado] || estado;
  }

  addMantenimiento() {
    if (!this.selectedEquipo) return;
    const dialogRef = this.dialog.open(CertificadoFormDialogComponent, {
      width: '500px',
      data: { equipoId: this.selectedEquipo.id }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.selectedEquipo) {
        this.equiposService.createMantenimiento(this.selectedEquipo.id, result).subscribe({
          next: () => {
            this.loadMantenimientos(this.selectedEquipo!.id);
            this.showAlert('Mantenimiento creado exitosamente', 'success');
          },
          error: (error) => {
            console.error('Error al crear mantenimiento:', error);
            this.showAlert('Error al crear el mantenimiento', 'error');
          }
        });
      }
    });
  }

  editMantenimiento(item: EquipoMantenimiento) {
    if (!this.selectedEquipo) return;
    const dialogRef = this.dialog.open(CertificadoFormDialogComponent, {
      width: '500px',
      data: { equipoId: this.selectedEquipo.id, mantenimiento: item }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.selectedEquipo) {
        this.equiposService.updateMantenimiento(item.id, result).subscribe(() => this.loadMantenimientos(this.selectedEquipo!.id));
      }
    });
  }

  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedEquipo = null;
  }

  editEquipo(id: number): void {
    this.router.navigate(['/equipos/editar', id]);
  }

  openMaintenanceModal(equipo: Equipo): void {
    this.selectedEquipo = equipo;
    this.showMaintenanceModal = true;
    this.loadMantenimientos(equipo.id);
  }

  closeMaintenanceModal(): void {
    this.showMaintenanceModal = false;
    this.selectedEquipo = null;
  }

  toggleStatus(equipo: Equipo): void {
    const nuevoEstado = equipo.estado === EstadoEquipo.OPERATIVA ? EstadoEquipo.BAJA : EstadoEquipo.OPERATIVA;

    // Actualizar optimistamente el estado en la UI
    const equipoIndex = this.equipos.findIndex(e => e.id === equipo.id);

    this.equiposService.changeStatus(equipo.id, nuevoEstado).subscribe({
      next: (updatedEquipo) => {
        // Actualizar el equipo en la lista con la respuesta del servidor
        if (equipoIndex !== -1) {
          this.equipos[equipoIndex] = updatedEquipo;
        }
        this.showAlert(`Equipo ${nuevoEstado === EstadoEquipo.OPERATIVA ? 'activado' : 'dado de baja'} correctamente`, 'success');
      },
      error: err => {
        console.error('Error changing status', err);
        this.showAlert('Error al cambiar el estado del equipo', 'error');
        // En caso de error, recargar para restaurar el estado correcto
        this.loadEquipos();
      }
    });
  }

  confirmDelete(equipo: Equipo): void {
    this.equipoToDelete = equipo;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.equipoToDelete = null;
  }

  deleteEquipo(): void {
    if (!this.equipoToDelete) return;

    this.deleting = true;
    const equipoId = this.equipoToDelete.id;
    const equipoNombre = this.equipoToDelete.nombre;

    this.equiposService.delete(equipoId).subscribe({
      next: () => {
        // Eliminar el equipo de la lista localmente
        this.equipos = this.equipos.filter(e => e.id !== equipoId);
        this.total = Math.max(0, this.total - 1);
        this.totalPages = Math.ceil(this.total / this.pageSize);

        // Si la página actual quedó vacía, ir a la página anterior
        if (this.equipos.length === 0 && this.currentPage > 1) {
          this.currentPage--;
          this.loadEquipos();
        }

        this.showAlert(`Equipo "${equipoNombre}" eliminado correctamente`, 'success');
        this.showDeleteModal = false;
        this.equipoToDelete = null;
        this.deleting = false;
      },
      error: err => {
        console.error('Error deleting equipo', err);
        this.showAlert(err.error?.message || 'Error al eliminar el equipo', 'error');
        this.deleting = false;
      }
    });
  }

  showAlert(message: string, type: 'success' | 'error'): void {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => this.closeAlert(), 5000);
  }

  closeAlert(): void {
    this.alertMessage = '';
  }

  getEstadoLabel(estado: EstadoEquipo): string {
    const option = this.estadoOptions.find(opt => opt.value === estado);
    return option ? option.label : estado;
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
