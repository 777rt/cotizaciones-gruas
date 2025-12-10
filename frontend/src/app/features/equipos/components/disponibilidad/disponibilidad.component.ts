import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EquiposService, EquipoUbicacion, EquipoEvento } from '../../services/equipos.service';
import { AuthService } from '../../../../auth/services/auth.service';
import { UbicacionMapaComponent } from '../ubicacion-mapa/ubicacion-mapa.component';

@Component({
  selector: 'app-disponibilidad',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatDialogModule, UbicacionMapaComponent],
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

  ngOnInit(): void {
    this.loadUserData();
    this.loadUbicacionesActivas();
    this.loadEventosProximos();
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
      next: (ubicaciones) => {
        this.ubicacionesActivas = ubicaciones;
        this.equiposEnPatio = ubicaciones.filter(u => u.tipoUbicacion === 'PATIO').length;
        this.equiposEnObra = ubicaciones.filter(u => u.tipoUbicacion === 'OBRA').length;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading ubicaciones:', err);
        this.loading = false;
      }
    });
  }

  loadEventosProximos(): void {
    this.equiposService.getEventosProximos(20).subscribe({
      next: (eventos) => {
        this.eventosProximos = eventos;
        this.proximosEventos = eventos.length;
      },
      error: (err) => {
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

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  openReasignarWizard(): void {
    // TODO: Implementar wizard de reasignación
    console.log('Abrir wizard de reasignación');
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
