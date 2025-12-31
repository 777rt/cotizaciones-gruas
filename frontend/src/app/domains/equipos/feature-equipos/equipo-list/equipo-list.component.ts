import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { EquiposService, Equipo, TipoEquipo, EstadoEquipo } from '../../data-access/equipos.service';
import { AuthService } from '../../../auth/data-access/auth.service';

import { EquipoConfiguracionViewComponent } from '../../ui-equipos/equipo-configuracion-view/equipo-configuracion-view.component';
import { MatDialog } from '@angular/material/dialog';
import { CertificadoFormDialogComponent } from '../../ui-equipos/certificado-form-dialog/certificado-form-dialog.component';
import { EquipoMantenimiento, EstadoMantenimiento as MaintenanceStatus } from '../../data-access/equipos.service';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';

@Component({
  selector: 'app-equipo-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatIconModule, EquipoConfiguracionViewComponent, DragDropModule, SidebarComponent],
  templateUrl: './equipo-list.component.html',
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

  // Estadísticas
  equipoStats = {
    total: 0,
    operativa: 0,
    mantencion: 0,
    fueraServicio: 0,
    baja: 0
  };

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


  isCommercial = false;

  ngOnInit(): void {
    this.checkContext();
    this.checkScreenSize();
    this.loadEquipos();
    this.calculateStats(); // Carga las estadísticas inmediatamente al entrar
    this.loadUserData();
  }

  checkContext() {
    // Detectar si estamos en una ruta comercial o si el usuario es comercial
    // Esto previene que se renderice el Sidebar de Admin duplicado dentro del Layout Comercial
    const url = this.router.url;
    const user = this.authService.currentUserValue;
    if (url.includes('/comercial') || (user && user.rol === 'comercial')) {
      this.isCommercial = true;
      this.sidebarOpen = false; // Forzar cerrado
    }
  }

  checkScreenSize() {
    if (!this.isCommercial && window.innerWidth >= 1024) {
      this.sidebarOpen = true;
    }
  }

  loadEquipos(): void {
    this.loading = true;

    // Si hay un filtro de estado por clicking en cards, usarlo si no hay uno seleccionado en el select manual
    const estadoToFilter = this.selectedStatusFilter !== 'TODOS' ? this.selectedStatusFilter : this.selectedEstado;

    this.equiposService.findAll(
      this.currentPage,
      this.pageSize,
      this.searchTerm,
      this.selectedTipo,
      estadoToFilter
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

  // Filtro por cards
  selectedStatusFilter = 'TODOS';
  filterByStats(status: string) {
    this.selectedStatusFilter = status;
    this.currentPage = 1;
    this.loadEquipos();
  }

  resetFilters() {
    this.searchTerm = '';
    this.selectedTipo = '';
    this.selectedEstado = '';
    this.selectedStatusFilter = 'TODOS';
    this.currentPage = 1;
    this.loadEquipos();
  }

  calculateStats() {
    // Nota: Como findAll es paginado, para estadísticas reales globales 
    // idealmente necesitaríamos un endpoint resumido. 
    // Por ahora, si total es manejable o el backend permite traer todo sin limit, lo hacemos.
    // O simplemente usamos los datos que tenemos si total < pageSize.

    // Para esta demo, haremos un fetch de todos los equipos (limit 1000) para calcular stats
    this.equiposService.findAll(1, 1000).subscribe(res => {
      const all = res.data;
      this.equipoStats = {
        total: res.total,
        operativa: all.filter(e => e.estado === EstadoEquipo.OPERATIVA).length,
        mantencion: all.filter(e => e.estado === EstadoEquipo.MANTENCION).length,
        fueraServicio: all.filter(e => e.estado === EstadoEquipo.FUERA_SERVICIO).length,
        baja: all.filter(e => e.estado === EstadoEquipo.BAJA).length,
      };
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
        this.showAlert(`Mantenimiento movido a ${this.getMantenimientoEstadoLabel(newStatus)} `, 'success');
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
        this.calculateStats(); // Refresh KPIs after status change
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
        } else {
          this.calculateStats(); // Refresh KPIs after deletion if page not empty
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

  navigateToAvailability(): void {
    if (this.isCommercial) {
      this.router.navigate(['/comercial/geolocalizacion']);
    } else {
      this.router.navigate(['/equipos/disponibilidad']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }
}
