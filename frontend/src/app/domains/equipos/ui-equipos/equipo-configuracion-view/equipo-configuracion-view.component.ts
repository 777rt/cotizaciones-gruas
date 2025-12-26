import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { EquipoConfiguracion, EquiposService } from '../../data-access/equipos.service';
import { EquipoConfiguracionBuilderComponent } from '../equipo-configuracion-builder/equipo-configuracion-builder.component';

@Component({
  selector: 'app-equipo-configuracion-view',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule
  ],
  templateUrl: './equipo-configuracion-view.component.html',
  styleUrls: ['./equipo-configuracion-view.component.css']
})
export class EquipoConfiguracionViewComponent implements OnChanges {
  @Input() equipoId!: number;
  configuracion: EquipoConfiguracion | null = null;
  loading = false;

  constructor(
    private equiposService: EquiposService,
    private dialog: MatDialog
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['equipoId'] && this.equipoId) {
      this.loadConfiguracion();
    }
  }

  loadConfiguracion() {
    this.loading = true;
    this.equiposService.getConfiguracion(this.equipoId).subscribe({
      next: (config) => {
        this.configuracion = config;
        this.loading = false;
      },
      error: (err) => {
        // Asumimos 404 como "sin configuración", otros errores loguear
        if (err.status !== 404) console.error(err);
        this.configuracion = null;
        this.loading = false;
      }
    });
  }

  // SCALES FOR VISUALIZATION (Fixed scale factor for view mode)
  // Usamos un factor de escala menor (x4) que en el builder (x5) para que quepa en el preview
  getScaledHeight() { return (this.configuracion?.alturaTotal || 10) * 4; }
  getScaledJib() { return (this.configuracion?.largoPluma || 10) * 4; }
  getScaledCJ() { return (this.configuracion?.contraplumaLargo || 5) * 4; }

  openBuilder() {
    const dialogRef = this.dialog.open(EquipoConfiguracionBuilderComponent, {
      width: '95vw',
      maxWidth: '98vw',
      height: '92vh',
      panelClass: 'full-screen-modal',
      data: {
        equipoId: this.equipoId,
        configuracion: this.configuracion
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      // Si el builder devuelve la configuración guardada, usarla directamente
      // Esto evita tener que hacer otra petición HTTP y muestra los datos inmediatamente
      if (result && result.id) {
        this.configuracion = result;
      }
      // Si el usuario canceló (result es null/undefined), no hacemos nada
      // La configuración actual sigue siendo válida
    });
  }
}
