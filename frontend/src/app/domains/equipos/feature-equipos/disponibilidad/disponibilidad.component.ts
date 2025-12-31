import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EquiposService, EquipoUbicacion, EquipoEvento, Equipo } from '../../data-access/equipos.service';
import { AuthService } from '../../../auth/data-access/auth.service';
import { UbicacionMapaComponent } from '../../ui-equipos/ubicacion-mapa/ubicacion-mapa.component';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';
import { AsignarEquipoDialogComponent } from '../../ui-equipos/asignar-equipo-dialog/asignar-equipo-dialog.component';

@Component({
  selector: 'app-disponibilidad',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatDialogModule, UbicacionMapaComponent, SidebarComponent],
  templateUrl: './disponibilidad.component.html',
  styleUrl: './disponibilidad.component.css',
})
export class DisponibilidadComponent implements OnInit {
  @ViewChild(UbicacionMapaComponent) mapaComponent!: UbicacionMapaComponent;

  ubicacionesActivas: EquipoUbicacion[] = [];
  eventosProximos: EquipoEvento[] = [];
  loading = true;
  sidebarOpen = false;
  userName = '';
  userRole = '';

  // Estadísticas
  equiposEnPatio = 0;
  equiposEnObra = 0;
  proximosEventos = 0;

  constructor(
    private equiposService: EquiposService,
    private router: Router,
    private authService: AuthService,
    private dialog: MatDialog
  ) { }

  isCommercial = false;

  ngOnInit(): void {
    this.checkContext();
    this.loadUserData();
    this.loadUbicacionesActivas();
    this.loadEventosProximos();
  }

  checkContext() {
    const url = this.router.url;
    const user = this.authService.currentUserValue;
    if (url.includes('/comercial') || (user && (user.rol === 'comercial' || user.rol === 'vendedor'))) {
      this.isCommercial = true;
      this.sidebarOpen = false;
    }
  }

  loadUserData(): void {
    const user = this.authService.currentUserValue;
    if (user) {
      this.userName = user.nombre || user.email || 'Usuario';
      this.userRole = user.rol || 'Sin rol';
    }
  }

  loadUbicacionesActivas(): void {
    this.equiposService.getAllUbicacionesActivas().subscribe({
      next: (ubicaciones: EquipoUbicacion[]) => {
        this.ubicacionesActivas = ubicaciones;
        this.equiposEnPatio = ubicaciones.filter((u: EquipoUbicacion) => u.tipoUbicacion === 'PATIO').length;
        this.equiposEnObra = ubicaciones.filter((u: EquipoUbicacion) => u.tipoUbicacion === 'OBRA').length;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading ubicaciones:', err);
        this.loading = false;
      }
    });
  }

  loadEventosProximos(): void {
    this.equiposService.getEventosProximos(20).subscribe({
      next: (eventos: EquipoEvento[]) => {
        this.eventosProximos = eventos;
        this.proximosEventos = eventos.length;
      },
      error: (err: any) => {
        console.error('Error loading eventos:', err);
      }
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
    this.sidebarOpen = false;
  }

  navigateBack(): void {
    // Usar isCommercial es más seguro porque ya verificó la URL y el rol en ngOnInit
    if (this.isCommercial) {
      this.router.navigate(['/comercial/inventario']);
    } else {
      this.router.navigate(['/admin/equipos']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  openAsignarEquipo(): void {
    // Cargar lista de equipos (usando límite alto para obtener todos)
    this.equiposService.findAll(1, 1000).subscribe({
      next: (response: any) => {
        const dialogRef = this.dialog.open(AsignarEquipoDialogComponent, {
          width: '600px',
          data: { equipos: response.data }
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.asignarUbicacionEquipo(result);
          }
        });
      },
      error: (error: any) => {
        console.error('Error al cargar equipos:', error);
        alert('Error al cargar la lista de equipos');
      }
    });
  }

  asignarUbicacionEquipo(data: any): void {
    // Generar un ID temporal para la obra (en producción esto vendría del backend)
    const obraId = data.tipoUbicacion === 'OBRA' ? Date.now() : undefined;

    const ubicacionDto = {
      tipoUbicacion: data.tipoUbicacion,
      lat: data.lat,
      lng: data.lng,
      obraId: obraId,
      fechaInicio: new Date().toISOString(),
      direccion: data.direccion,
      nombreObra: data.nombreObra
    };

    this.equiposService.createUbicacion(data.equipoId, ubicacionDto).subscribe({
      next: (ubicacion: EquipoUbicacion) => {
        console.log('Ubicación asignada:', ubicacion);

        alert(`✅ Ubicación asignada exitosamente\n${data.tipoUbicacion === 'OBRA' ? `Obra: ${data.nombreObra}\nID: ${obraId}` : 'Patio Central'}\nDirección: ${data.direccion}`);

        // Recargar ubicaciones activas
        this.loadUbicacionesActivas();
      },
      error: (error: any) => {
        console.error('Error al asignar ubicación:', error);
        alert('❌ Error al asignar ubicación: ' + (error.error?.message || 'Error desconocido'));
      }
    });
  }

  onCerrarUbicacion(equipoId: number): void {
    // 1. Optimistic UI Update: Eliminar visualmente de inmediato
    const previousState = [...this.ubicacionesActivas];
    this.ubicacionesActivas = this.ubicacionesActivas.filter(u => u.equipoId !== equipoId);

    // Actualizar contadores
    this.equiposEnPatio = this.ubicacionesActivas.filter(u => u.tipoUbicacion === 'PATIO').length;
    this.equiposEnObra = this.ubicacionesActivas.filter(u => u.tipoUbicacion === 'OBRA').length;

    // 2. Llamada al Backend
    this.equiposService.cerrarUbicacion(equipoId).subscribe({
      next: () => {
        // Éxito confirmado, recargar para asegurar consistencia total
        this.loadUbicacionesActivas();
      },
      error: (err: any) => {
        console.error('Error al cerrar ubicación:', err);
        alert('❌ Error al finalizar ubicación. Se revertirán los cambios.');

        // Revertir cambios visuales en caso de error
        this.ubicacionesActivas = previousState;
        this.loadUbicacionesActivas();
      }
    });
  }

  onVerDetalles(equipoId: number): void {
    // Navegar a la vista de detalle del equipo (si existe)
    // this.router.navigate(['/equipos', equipoId]);
    alert(`Ver detalles del equipo #${equipoId} (Ir a página de detalle)`);
  }

  onReasignar(equipoId: number): void {
    // Abrir el diálogo de asignación preseleccionando este equipo
    // Esto requiere lógica extra en openAsignarEquipo para preseleccionar
    // Por ahora solo abrimos el dialogo simple
    this.openAsignarEquipo();
  }

  getTipoEventoLabel(tipo: string): string {
    const labels: { [key: string]: string } = {
      'TRASLADO': 'Traslado',
      'INICIO_OBRA': 'Inicio de Obra',
      'FIN_OBRA': 'Fin de Obra',
      'RESERVA': 'Reserva'
    };
    return labels[tipo] || tipo;
  }

  getTipoEventoIcon(tipo: string): string {
    const icons: { [key: string]: string } = {
      'TRASLADO': 'local_shipping',
      'INICIO_OBRA': 'play_circle',
      'FIN_OBRA': 'stop_circle',
      'RESERVA': 'event'
    };
    return icons[tipo] || 'event';
  }
}
