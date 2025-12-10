import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { EquipoConfiguracion, EquiposService } from '../../services/equipos.service';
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
  template: `
    <div class="config-container" *ngIf="!loading">
      <!-- Estado: Sin configuración -->
      <div class="no-config" *ngIf="!configuracion">
        <mat-icon class="large-icon">settings_suggest</mat-icon>
        <p>No hay configuración técnica definida para este equipo.</p>
        <button mat-flat-button color="primary" (click)="openBuilder()">
          <mat-icon>add</mat-icon> Crear Configuración
        </button>
      </div>

      <!-- Estado: Con configuración -->
      <mat-card class="config-card" *ngIf="configuracion">
        <mat-card-header>
          <mat-card-title>Ficha Técnica Actual</mat-card-title>
          <mat-card-subtitle>
             Actualizado: {{ configuracion.updatedAt | date:'mediumDate' }}
          </mat-card-subtitle>
          <button mat-icon-button class="edit-btn" (click)="openBuilder()">
            <mat-icon>edit</mat-icon>
          </button>
        </mat-card-header>
        
        <mat-card-content>
          <div class="specs-grid">
            <div class="spec-item">
              <label>Tipo de Pluma</label>
              <div class="value">{{ configuracion.tipoPluma }}</div>
            </div>
            <div class="spec-item">
              <label>Base</label>
              <div class="value">{{ configuracion.base }}</div>
            </div>
            <div class="spec-item highlight">
              <label>Altura Total</label>
              <div class="value">{{ configuracion.alturaTotal }} m</div>
            </div>
            <div class="spec-item">
              <label>Contrapeso</label>
              <div class="value">{{ configuracion.contrapeso }} T</div>
            </div>
          </div>

          <!-- VISUALIZACION 3D INCRUSTADA -->
          <div class="read-only-simulation-container">
            <h4>Representación Visual</h4>
            <div class="simulation-scene">
               <div class="sky-gradient"></div>
               <div class="crane-visual-container">
                    <div class="crane-pivot">
                        <div class="vis-tower-shaft" [style.height.px]="getScaledHeight()">
                            <div class="lattice-structure"></div>
                            
                            <!-- COTA ALTURA -->
                            <div class="dim-line-vertical">
                               <div class="dim-tick top"></div>
                               <div class="dim-label-vert">{{ configuracion.alturaTotal }}m</div>
                               <div class="dim-tick bottom"></div>
                            </div>
                            
                            <div class="top-assembly">
                                <div class="vis-cabin"></div>
                                <div class="vis-mast-head"></div>
                                
                                <div class="vis-counterjib" [style.width.px]="getScaledCJ()">
                                    <!-- COTA CONTRAPLUMA -->
                                    <div class="dim-line-horizontal cj">
                                       <div class="dim-tick left"></div>
                                       <div class="dim-label">{{ configuracion.contraplumaLargo }}m</div>
                                       <div class="dim-tick right"></div>
                                    </div>
                                </div>
                                
                                <div class="vis-jib-arm" [style.width.px]="getScaledJib()">
                                    <!-- COTA PLUMA -->
                                    <div class="dim-line-horizontal">
                                       <div class="dim-tick left"></div>
                                       <div class="dim-label">{{ configuracion.largoPluma }}m</div>
                                       <div class="dim-tick right"></div>
                                    </div>

                                    <div class="vis-trolley-hook">
                                        <div class="vis-cable"></div>
                                        <div class="vis-hook-icon">⚓</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
               </div>
               <div class="ground-rect"></div>
            </div>
          </div>

          <div class="sections-detail" *ngIf="configuracion.seccionesTorre?.length">
              <h4>Detalle de Tramos</h4>
              <mat-chip-set>
                  <mat-chip *ngFor="let sec of configuracion.seccionesTorre">
                      {{ sec.tipo }} ({{ sec.largo }}m)
                  </mat-chip>
              </mat-chip-set>
          </div>
        </mat-card-content>
      </mat-card>
    </div>

    <div class="loading" *ngIf="loading">
        <div class="spinner"></div> Cargando configuración...
    </div>
  `,
  styles: [`
    .config-container {
      padding: 16px 0;
    }
    .no-config {
      text-align: center;
      padding: 40px;
      background: #f5f5f5;
      border-radius: 8px;
      border: 2px dashed #e0e0e0;
    }
    .large-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
      color: #bdbdbd;
    }
    .no-config p {
      color: #757575;
      margin-bottom: 24px;
    }

    .config-card {
      background: white;
      border: 1px solid #e0e0e0;
      box-shadow: none;
    }

    .mat-mdc-card-header {
      padding: 16px;
      border-bottom: 1px solid #f0f0f0;
      display: flex;
      justify-content: space-between;
    }
    
    .edit-btn { margin-left: auto; }

    .specs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 24px;
      padding: 24px 16px;
    }

    .spec-item label {
      display: block;
      font-size: 11px;
      text-transform: uppercase;
      color: #757575;
      margin-bottom: 4px;
    }
    .spec-item .value { font-size: 16px; font-weight: 500; color: #212121; }
    .spec-item.highlight .value { color: #1976d2; font-weight: 700; font-size: 18px; }

    .read-only-simulation-container {
        margin: 20px 0;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
        background: #f9f9f9;
        height: 350px; /* Altura fija para visualización */
        display: flex;
        flex-direction: column;
    }
    .read-only-simulation-container h4 {
        padding: 10px 16px;
        margin: 0;
        background: #f0f0f0;
        color: #555;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        border-bottom: 1px solid #e0e0e0;
    }

    /* ESTILOS COPIA DE LA SIMULACIÓN 3D */
    .simulation-scene { flex: 1; position: relative; background: radial-gradient(circle at 50% 30%, #e1f5fe 0%, #b3e5fc 100%); display: flex; justify-content: center; overflow: hidden; box-shadow: inset 0 0 50px rgba(0,0,0,0.05); }
    .sky-gradient { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.4) 100%); }
    .ground-rect { position: absolute; bottom: 0; left: 0; right: 0; height: 60px; background: #6d4c41; border-top: 6px solid #5d4037; z-index: 10; box-shadow: 0 -5px 15px rgba(0,0,0,0.2); }
    
    .crane-visual-container { position: absolute; inset: 0; bottom: 60px; display: flex; justify-content: center; align-items: flex-end; pointer-events: none; }
    .vis-tower-shaft { width: 22px; background: #37474f; border: 2px solid #263238; position: relative; display: flex; justify-content: center; transition: height 1s ease-out; box-shadow: 5px 0 15px rgba(0,0,0,0.3); }
    .lattice-structure { position: absolute; inset: 0; background: repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,255,255,0.15) 6px); }
    
    .top-assembly { position: absolute; top: 0; left: 50%; width: 0; height: 0; overflow: visible; filter: drop-shadow(4px 4px 6px rgba(0,0,0,0.3)); }
    .vis-cabin { position: absolute; top: -30px; right: 6px; width: 35px; height: 24px; background: #ffb300; border: 2px solid #e65100; z-index: 20; border-radius: 2px; }
    .vis-mast-head { position: absolute; bottom: 0; left: -7px; width: 14px; height: 45px; background: #455a64; clip-path: polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%); z-index: 15; }
    .vis-counterjib { position: absolute; bottom: 0; right: 10px; height: 14px; background: #ef6c00; border: 2px solid #bf360c; transform-origin: bottom right; z-index: 10; transition: width 0.5s; border-radius: 0 4px 4px 0; }
    .vis-jib-arm { position: absolute; bottom: 0; left: 10px; height: 14px; background: #0288d1; border: 2px solid #01579b; transform-origin: bottom left; z-index: 10; transition: width 0.5s; border-radius: 4px 0 0 4px; }
    .vis-trolley-hook { position: absolute; top: 20px; right: 20px; width: 12px; height: 10px; background: #263238; box-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
    .vis-cable { position: absolute; top: 0; left: 5px; width: 2px; height: 80px; background: rgba(38, 50, 56, 0.6); }
    .vis-hook-icon { position: absolute; bottom: -90px; left: -10px; font-size: 24px; }
    
    /* COTAS MINI */
    .dim-line-vertical { position: absolute; right: 250%; top: -10px; bottom: -10px; height: auto; border-right: 1px dashed #37474f; display: flex; align-items: center; justify-content: flex-end; padding-right: 0; width: 40px; }
    .dim-tick { position: absolute; width: 8px; height: 1px; background: #37474f; right: -4px; }
    .dim-tick.top { top: 0; } .dim-tick.bottom { bottom: 0; }
    .dim-label-vert { position: absolute; right: 8px; transform: rotate(-90deg); transform-origin: center right; background: #fff; padding: 2px 6px; font-size: 10px; border: 1px solid #cfd8dc; border-radius: 3px; font-weight: 700; color: #37474f; white-space: nowrap; }

    .dim-line-horizontal { position: absolute; top: -35px; left: 0; width: 100%; border-bottom: 1px dashed #0277bd; display: flex; justify-content: center; padding-bottom: 6px; }
    .dim-line-horizontal.cj { top: -70px; border-bottom-color: #ef6c00; }
    .dim-line-horizontal .dim-tick { width: 1px; height: 8px; background: #0277bd; top: auto; bottom: -4px; right: auto; }
    .dim-line-horizontal .dim-tick.left { left: 0; } .dim-line-horizontal .dim-tick.right { right: 0; }
    .dim-line-horizontal.cj .dim-tick { background: #ef6c00; }
    .dim-label { font-size: 10px; font-weight: 700; background: #fff; padding: 1px 6px; border-radius: 3px; border: 1px solid #cfd8dc; color: #37474f; }
    
     .sections-detail { margin-top: 20px; border-top: 1px solid #eee; padding-top: 15px; }
     .sections-detail h4 { margin: 0 0 10px 0; font-size: 13px; color: #757575; }
     .loading { text-align: center; padding: 20px; color: #757575; }
  `]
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
