import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { EquiposService, Equipo, TipoUbicacion } from '../../services/equipos.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

export interface AsignarEquipoData {
  equipos: Equipo[];
}

export interface AsignarEquipoResult {
  equipoId: number;
  tipoUbicacion: TipoUbicacion;
  lat: number;
  lng: number;
  direccion: string;
  nombreObra: string;
}

interface DireccionSugerencia {
  display_name: string;
  lat: string;
  lon: string;
}

@Component({
  selector: 'app-asignar-equipo-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatAutocompleteModule,
    MatButtonToggleModule
  ],
  template: `
    <div class="dialog-header">
      <h2 mat-dialog-title>
        <div class="icon-container">
          <mat-icon>add_location_alt</mat-icon>
        </div>
        <span>Asignar Nueva Ubicación</span>
      </h2>
      <button mat-icon-button class="close-btn" (click)="onCancel()">
        <mat-icon>close</mat-icon>
      </button>
    </div>
    
    <mat-dialog-content class="custom-scroll">
      <form [formGroup]="form" class="asignar-form">
        
        <div class="form-section">
          <h3><mat-icon>precision_manufacturing</mat-icon> Datos del Equipo</h3>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Seleccionar Equipo</mat-label>
            <mat-select formControlName="equipoId" required placeholder="Busque o seleccione un equipo">
              <mat-select-trigger>
                <div class="select-trigger-content" *ngIf="getSelectedEquipo() as equipo">
                  <span class="equipo-badge {{equipo.tipo}}">{{equipo.tipo | slice:0:1}}</span>
                  <span class="equipo-name">{{ equipo.nombre }}</span>
                </div>
              </mat-select-trigger>
              <mat-option *ngFor="let equipo of data.equipos" [value]="equipo.id">
                <div class="equipo-option">
                  <span class="equipo-badge {{equipo.tipo}}">{{equipo.tipo | slice:0:1}}</span>
                  <div class="equipo-info">
                    <span class="name">{{ equipo.nombre }}</span>
                    <span class="type">{{ equipo.tipo }}</span>
                  </div>
                </div>
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="form-section">
          <h3><mat-icon>map</mat-icon> Ubicación de Destino</h3>
          
          <div class="toggle-type">
            <mat-button-toggle-group formControlName="tipoUbicacion" class="custom-toggle">
              <mat-button-toggle value="PATIO">
                <mat-icon>warehouse</mat-icon> PATIO
              </mat-button-toggle>
              <mat-button-toggle value="OBRA">
                <mat-icon>apartment</mat-icon> OBRA
              </mat-button-toggle>
            </mat-button-toggle-group>
          </div>

          <div class="obra-fields" *ngIf="form.get('tipoUbicacion')?.value === 'OBRA'">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Nombre de la Obra</mat-label>
              <input matInput formControlName="nombreObra" placeholder="Ej: Edificio Torre Central">
              <mat-icon matPrefix>business</mat-icon>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Dirección / Referencia</mat-label>
            <input 
              matInput 
              formControlName="direccion" 
              placeholder="Escriba para buscar dirección..."
              [matAutocomplete]="auto"
              (input)="onDireccionInput()">
            <mat-icon matPrefix>search</mat-icon>
            <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onDireccionSelected($event)" class="custom-autocomplete">
              <mat-option *ngFor="let sugerencia of direccionesSugeridas" [value]="sugerencia">
                <div class="direccion-option">
                  <div class="icon-box"><mat-icon>place</mat-icon></div>
                  <span>{{ sugerencia.display_name }}</span>
                </div>
              </mat-option>
            </mat-autocomplete>
            <mat-hint align="end" *ngIf="!coordenadasLlenas" class="warning-hint">
              <mat-icon>warning</mat-icon> Seleccione una dirección para coordenadas
            </mat-hint>
          </mat-form-field>
        </div>

        <div class="coordenadas-card" [class.filled]="coordenadasLlenas">
          <div class="card-header">
            <h3><mat-icon>satellite</mat-icon> Coordenadas GPS</h3>
            <div class="status-badge" *ngIf="coordenadasLlenas">
              <mat-icon>check_circle</mat-icon> OK
            </div>
          </div>
          
          <div class="coords-grid">
            <div class="coord-item">
              <label>Latitud</label>
              <div class="value">{{ form.get('lat')?.value || '---' }}</div>
            </div>
            <div class="coord-item">
              <label>Longitud</label>
              <div class="value">{{ form.get('lng')?.value || '---' }}</div>
            </div>
          </div>
          <p class="coords-hint" *ngIf="!coordenadasLlenas">
            Las coordenadas se completarán automáticamente al buscar una dirección.
          </p>
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-actions">
      <button mat-button class="cancel-btn" (click)="onCancel()">Cancelar</button>
      <button mat-flat-button color="primary" class="confirm-btn" (click)="onSubmit()" [disabled]="!form.valid || !coordenadasLlenas">
        Asignar Equipo
      </button>
    </div>
  `,
  styles: [`
    :host {
      --primary-color: #1e293b; /* Corporate Navy */
      --bg-color: #f8fafc;
      --text-color: #1e293b;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid #e2e8f0;
    }

    .dialog-header h2 {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: var(--text-color);
    }

    .icon-container {
      width: 40px;
      height: 40px;
      background: #e0e7ff;
      color: var(--primary-color);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .custom-scroll {
      padding: 24px !important;
      max-height: 70vh;
      overflow-y: auto;
    }

    .form-section {
      margin-bottom: 24px;
    }

    .form-section h3 {
      font-size: 14px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0 0 16px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .form-section h3 mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .full-width {
      width: 100%;
    }

    /* Equipo Select Styles */
    .equipo-option, .select-trigger-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .equipo-badge {
      font-size: 10px;
      font-weight: 700;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      background: #64748b;
    }

    .equipo-badge.GRUA_TORRE { background: #f59e0b; }
    .equipo-badge.GRUA_MOVIL { background: #3b82f6; }

    .equipo-info {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }

    .equipo-info .name { font-weight: 500; font-size: 14px; }
    .equipo-info .type { font-size: 11px; color: #64748b; }

    /* Toggle Styles */
    .toggle-type {
      display: flex;
      justify-content: center;
      margin-bottom: 16px;
    }

    .custom-toggle {
      width: 100%;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      overflow: hidden;
    }

    .custom-toggle mat-button-toggle {
      width: 50%;
      font-weight: 500;
      border-right: 1px solid #e2e8f0;
    }

    .custom-toggle mat-button-toggle:last-child {
      border-right: none;
    }

    .custom-toggle mat-button-toggle::ng-deep .mat-button-toggle-label-content {
      line-height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .custom-toggle mat-button-toggle-checked {
      background-color: #eff6ff !important;
      color: var(--primary-color) !important;
    }

    /* Autocomplete */
    .direccion-option {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 8px 0;
    }

    .direccion-option .icon-box {
      margin-top: 2px;
      color: #94a3b8;
    }

    .direccion-option span {
      font-size: 13px;
      line-height: 1.4;
      white-space: normal;
    }

    .warning-hint {
      color: #ef4444;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    
    .warning-hint mat-icon { font-size: 14px; width: 14px; height: 14px; }

    /* Coordenadas Card */
    .coordenadas-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
      transition: all 0.3s;
    }

    .coordenadas-card.filled {
      background: #f0fdf4;
      border-color: #bbf7d0;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .card-header h3 {
      margin: 0;
      font-size: 13px;
      color: #64748b;
    }

    .status-badge {
      font-size: 11px;
      font-weight: 700;
      color: #15803d;
      display: flex;
      align-items: center;
      gap: 4px;
      background: white;
      padding: 2px 8px;
      border-radius: 12px;
      border: 1px solid #bbf7d0;
    }

    .status-badge mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .coords-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .coord-item label {
      font-size: 11px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      display: block;
      margin-bottom: 4px;
    }

    .coord-item .value {
      font-family: monospace;
      font-size: 14px;
      color: #1e293b;
      background: white;
      padding: 8px;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
      text-align: center;
    }

    .coords-hint {
      margin: 12px 0 0 0;
      font-size: 12px;
      color: #94a3b8;
      text-align: center;
      font-style: italic;
    }

    .dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }

    .confirm-btn {
      padding: 0 24px;
      height: 48px;
      border-radius: 8px;
      font-weight: 500;
    }
  `]
})
export class AsignarEquipoDialogComponent implements OnInit {
  form: FormGroup;
  direccionesSugeridas: DireccionSugerencia[] = [];
  coordenadasLlenas = false;
  private searchTimeout: any;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AsignarEquipoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AsignarEquipoData
  ) {
    this.form = this.fb.group({
      equipoId: [null, Validators.required],
      tipoUbicacion: ['PATIO', Validators.required],
      nombreObra: [''],
      direccion: ['', Validators.required],
      lat: [null, [Validators.required, Validators.min(-90), Validators.max(90)]],
      lng: [null, [Validators.required, Validators.min(-180), Validators.max(180)]]
    });
  }

  ngOnInit(): void {
    // Observar cambios en el tipo de ubicación
    this.form.get('tipoUbicacion')?.valueChanges.subscribe(tipo => {
      const nombreObraControl = this.form.get('nombreObra');
      if (tipo === 'OBRA') {
        nombreObraControl?.setValidators([Validators.required]);
      } else {
        nombreObraControl?.clearValidators();
        nombreObraControl?.setValue('');
      }
      nombreObraControl?.updateValueAndValidity();
    });

    // Observar cambios en las coordenadas
    this.form.get('lat')?.valueChanges.subscribe(() => this.checkCoordenadasLlenas());
    this.form.get('lng')?.valueChanges.subscribe(() => this.checkCoordenadasLlenas());
  }

  getSelectedEquipo() {
    const id = this.form.get('equipoId')?.value;
    return this.data.equipos.find(e => e.id === id);
  }

  onDireccionInput(): void {
    clearTimeout(this.searchTimeout);
    const query = this.form.get('direccion')?.value;

    if (typeof query === 'string' && query.length >= 3) {
      this.searchTimeout = setTimeout(() => {
        this.buscarDirecciones(query);
      }, 500);
    } else {
      this.direccionesSugeridas = [];
    }
  }

  buscarDirecciones(query: string): void {
    // Usar el endpoint del backend como proxy para evitar problemas de CORS
    const url = `http://localhost:3000/api/v1/geocoding/search?q=${encodeURIComponent(query)}`;

    fetch(url)
      .then(response => response.json())
      .then((data: DireccionSugerencia[]) => {
        this.direccionesSugeridas = data;
      })
      .catch(error => {
        console.error('Error al buscar direcciones:', error);
        this.direccionesSugeridas = [];
      });
  }

  onDireccionSelected(event: any): void {
    const sugerencia: DireccionSugerencia = event.option.value;

    // Establecer la dirección y coordenadas
    this.form.patchValue({
      direccion: sugerencia.display_name,
      lat: parseFloat(sugerencia.lat),
      lng: parseFloat(sugerencia.lon)
    });

    // Limpiar sugerencias
    this.direccionesSugeridas = [];
  }

  checkCoordenadasLlenas(): void {
    const lat = this.form.get('lat')?.value;
    const lng = this.form.get('lng')?.value;
    this.coordenadasLlenas = lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng);
  }

  onSubmit(): void {
    if (this.form.valid && this.coordenadasLlenas) {
      const result: AsignarEquipoResult = {
        equipoId: this.form.value.equipoId,
        tipoUbicacion: this.form.value.tipoUbicacion,
        lat: parseFloat(this.form.value.lat),
        lng: parseFloat(this.form.value.lng),
        direccion: this.form.value.direccion,
        nombreObra: this.form.value.nombreObra || 'Patio Central'
      };
      this.dialogRef.close(result);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
