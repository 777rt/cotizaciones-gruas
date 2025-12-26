import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { EquiposService, EquipoConfiguracion } from '../../data-access/equipos.service';

interface SeccionInfo {
  label: string;
  valores: number[];
  color: string;
  pesoPorMetro: number;
  ancho: number;
  categoria?: 'pluma' | 'contrapluma' | 'accesorios';
}

@Component({
  selector: 'app-equipo-configuracion-builder',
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
    MatTabsModule,
    MatTooltipModule,
    MatBadgeModule,
    MatButtonToggleModule,
    DragDropModule
  ],
  templateUrl: './equipo-configuracion-builder.component.html',
  styleUrls: ['./equipo-configuracion-builder.component.css']
})
export class EquipoConfiguracionBuilderComponent implements OnInit {
  form: FormGroup;
  seccionesTorre: any[] = [];
  seccionesPluma: any[] = [];
  seccionesContrapluma: any[] = [];
  isEditing = false;
  equipoId: number;
  mainTabIndex = 0;
  calculoFisica = { pesoEstructura: 0, wcDesign: 0, advertencia: '' };

  // Constantes para cálculos físicos de la grúa
  // Mapa de densidades lineales por tipo de pluma (kg/m) - según fabricantes promedio
  readonly DENSIDAD_POR_TIPO_PLUMA: { [key: string]: number } = {
    'Estandar': 75,      // Pluma con tirantes: 65-85 kg/m → promedio 75
    'Renforzada': 90,    // Pluma reforzada: más pesada, ~90 kg/m
    'Larga': 70,         // Pluma larga distancia: estructura más liviana, ~70 kg/m
    'Flat-Top': 65,      // Pluma fija (flat-top): 55-75 kg/m → promedio 65
    'Luffing': 95        // Pluma Luffing: 80-110 kg/m → promedio 95 (más pesada)
  };
  readonly FACTOR_DENSIDAD_CONTRAPLUMA = 0.6;  // Contrapluma es 60% de la densidad de pluma
  readonly FACTOR_CAPACIDAD_MAX_CP = 1.8;      // Factor empírico para capacidad máxima contrapesos
  readonly BETA = 0.4;                          // centro de gravedad a beta*L desde la bisagra
  readonly THETA_MIN_MECANICO = 0;              // ángulo mínimo mecánico (grados)
  readonly THETA_MAX_MECANICO = 85;             // ángulo máximo mecánico (grados)

  catalogoTorre: { [key: string]: SeccionInfo } = {
    'base': { label: 'Sección Base', valores: [2.0, 2.5, 3.0, 5.0], color: '#795548', pesoPorMetro: 1.5, ancho: 2.5 },
    'estandar': { label: 'Sección Estándar', valores: [3.0, 5.0, 6.0], color: '#1976d2', pesoPorMetro: 0.8, ancho: 1.6 },
    'reforzada': { label: 'Reforzada', valores: [3.0, 5.0], color: '#d32f2f', pesoPorMetro: 1.2, ancho: 2.0 },
  };
  towerKeys = Object.keys(this.catalogoTorre);
  catalogoPluma: { [key: string]: SeccionInfo } = { 'tramo_pluma': { label: 'Tramo', valores: [5, 10], color: '#1565c0', pesoPorMetro: 0.5, ancho: 1.0 } };
  catalogoContrapluma: { [key: string]: SeccionInfo } = { 'estructura': { label: 'Tramo CP', valores: [2.5, 4.5], color: '#d84315', pesoPorMetro: 0.6, ancho: 1.2 } };

  constructor(
    private fb: FormBuilder,
    private equiposService: EquiposService,
    public dialogRef: MatDialogRef<EquipoConfiguracionBuilderComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { equipoId: number, configuracion?: EquipoConfiguracion }
  ) {
    this.equipoId = data.equipoId;
    this.form = this.fb.group({
      tipoPluma: ['Estandar', Validators.required],
      base: ['Fija', Validators.required],
      factorSeguridad: [1.25],
      alturaTotal: [{ value: 0, disabled: true }],
      largoPluma: [{ value: 0, disabled: true }],
      contraplumaLargo: [{ value: 0, disabled: true }],
      contrapeso: [0, [Validators.required, Validators.min(0)]],
      // Campos calculados automáticamente (disabled para solo lectura)
      anguloMin: [{ value: 0, disabled: true }],
      anguloMax: [{ value: 85, disabled: true }],
      capacidadPunta: [{ value: 0, disabled: true }],
      pesoPluma: [{ value: 0, disabled: true }],
      contraplumaPeso: [{ value: 0, disabled: true }],
      capacidadMaxContrapesos: [{ value: 0, disabled: true }]
    });
  }

  ngOnInit(): void {
    if (this.data.configuracion) {
      this.isEditing = true;
      this.form.patchValue(this.data.configuracion);
      this.seccionesTorre = this.data.configuracion.seccionesTorre || [];
      const allJibParts = this.data.configuracion.seccionesPluma || [];
      this.seccionesPluma = allJibParts.filter((p: any) => p.categoria === 'pluma' || !p.categoria);
      this.seccionesContrapluma = allJibParts.filter((p: any) => p.categoria === 'contrapluma');

      // Recalc geometry first
      this.recalcTorre();
      this.recalcPluma();
      this.recalcContrapluma();
    } else {
      if (this.seccionesTorre.length === 0) { this.addSectionTorre('Sección Base', 2.0); }
    }

    // REACTIVE CALCULATIONS: Subscribe to changes triggers physics update
    this.form.get('factorSeguridad')?.valueChanges.subscribe(() => this.recalcularFisica());
    this.form.get('base')?.valueChanges.subscribe(() => this.recalcularFisica());
    this.form.get('tipoPluma')?.valueChanges.subscribe(() => this.recalcularFisica());
    this.form.get('contrapeso')?.valueChanges.subscribe(() => this.recalcularFisica());

    // Initial Calc
    setTimeout(() => this.recalcularFisica(), 100);
  }

  dropTorre(event: CdkDragDrop<string[]>) { moveItemInArray(this.seccionesTorre, event.previousIndex, event.currentIndex); }
  addSectionTorre(tipo: string, largo: number) {
    this.seccionesTorre.push({ tipo, largo, id: Date.now() });
    this.recalcTorre();
    // Auto-scroll to top (which is visually the highest point of the tower)
    setTimeout(() => {
      const scrollArea = document.querySelector('.tower-scroll-area');
      if (scrollArea) scrollArea.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  }
  removeSectionTorre(index: number) { this.seccionesTorre.splice(index, 1); this.recalcTorre(); }
  recalcTorre() {
    const total = this.seccionesTorre.reduce((acc, curr) => acc + curr.largo, 0);
    this.form.get('alturaTotal')?.setValue(parseFloat(total.toFixed(2)));
    this.recalcularFisica();
  }
  getSeccionColor(tipo: string): string { const found = Object.values(this.catalogoTorre).find(c => c.label === tipo || tipo.includes(c.label)); return found ? found.color : '#999'; }

  dropPlumaGeneral(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) { moveItemInArray(event.container.data, event.previousIndex, event.currentIndex); }
    else { transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex); }
    this.recalcPluma(); this.recalcContrapluma();
  }
  addPluma(tipo: string, largo: number) { this.seccionesPluma.push({ tipo, largo, categoria: 'pluma', id: Date.now() }); this.recalcPluma(); }
  removePluma(index: number) { this.seccionesPluma.splice(index, 1); this.recalcPluma(); }
  recalcPluma() { const total = this.seccionesPluma.reduce((acc, curr) => acc + curr.largo, 0); this.form.get('largoPluma')?.setValue(parseFloat(total.toFixed(2))); }
  addContrapluma(tipo: string, largo: number) { this.seccionesContrapluma.push({ tipo, largo, categoria: 'contrapluma', id: Date.now() }); this.recalcContrapluma(); }
  removeContrapluma(index: number) { this.seccionesContrapluma.splice(index, 1); this.recalcContrapluma(); }
  recalcContrapluma() { const total = this.seccionesContrapluma.reduce((acc, curr) => acc + curr.largo, 0); this.form.get('contraplumaLargo')?.setValue(parseFloat(total.toFixed(2))); }

  // SCALES FOR VISUALIZATION
  getScaledHeight() { return (this.form.get('alturaTotal')?.value || 10) * 5; }
  getScaledJib() { return (this.form.get('largoPluma')?.value || 10) * 5; }
  getScaledCJ() { return (this.form.get('contraplumaLargo')?.value || 5) * 5; }

  recalcularFisica() {
    // Obtener valores del formulario
    const L = parseFloat(this.form.get('largoPluma')?.value) || 0;      // Largo pluma (m)
    const L_back = parseFloat(this.form.get('contraplumaLargo')?.value) || 0; // Largo contrapluma (m)
    const Wc = parseFloat(this.form.get('contrapeso')?.value) || 0;     // Contrapeso (kg)
    const FS = parseFloat(this.form.get('factorSeguridad')?.value) || 1.30;
    const altura = parseFloat(this.form.get('alturaTotal')?.value) || 0;

    // Si no hay datos suficientes, valores por defecto
    if (L === 0 && L_back === 0) {
      this.calculoFisica = { pesoEstructura: 0, wcDesign: 0, advertencia: '' };
      this.form.get('anguloMin')?.setValue(0);
      this.form.get('anguloMax')?.setValue(85);
      this.form.get('capacidadPunta')?.setValue(0);
      this.form.get('contraplumaPeso')?.setValue(0);
      return;
    }

    // === CÁLCULOS DE PESO ===
    // Obtener tipo de pluma para determinar densidad lineal
    const tipoPluma = this.form.get('tipoPluma')?.value || 'Estandar';
    const densidadPluma = this.DENSIDAD_POR_TIPO_PLUMA[tipoPluma] || 75; // kg/m

    // Peso de la pluma: peso_pluma = L_m × densidad_kgm (convertido a toneladas)
    const W_b = (densidadPluma * L) / 1000; // toneladas

    // Peso de la contrapluma: 60% de la densidad de la pluma (estructura más liviana)
    // Fórmula: peso_contrapluma = L_back × (densidad_pluma × FACTOR_DENSIDAD_CONTRAPLUMA)
    const densidadContrapluma = densidadPluma * this.FACTOR_DENSIDAD_CONTRAPLUMA;
    const W_cp = (densidadContrapluma * L_back) / 1000; // toneladas

    // === CAPACIDAD MÁXIMA DE CONTRAPESOS ===
    // Fórmula empírica: capacidad_max_contrapesos ≈ FACTOR × (peso_contrapluma + 0.5 × peso_pluma)
    // Basado en que fabricantes diseñan la contrapluma para resistir 1.5x-2.5x el momento máximo
    const capacidadMaxContrapesos = this.FACTOR_CAPACIDAD_MAX_CP * (W_cp + 0.5 * W_b);

    // Peso estimado de la torre
    const pesoTorre = this.seccionesTorre.reduce((acc, sec) => {
      const cat = Object.values(this.catalogoTorre).find(c => c.label === sec.tipo || sec.tipo.includes(c.label));
      return acc + (cat ? cat.pesoPorMetro * sec.largo : 1.0 * sec.largo);
    }, 0);

    this.calculoFisica.pesoEstructura = pesoTorre + W_b + W_cp;

    // === CÁLCULOS DE ÁNGULOS ===
    // d_c = distancia del contrapeso desde el eje (usamos L_back)
    const d_c = L_back > 0 ? L_back * 0.9 : 1; // 90% del largo de contrapluma

    // Convertimos Wc a toneladas si viene en kg (asumimos que ya está en toneladas)
    const Wc_t = Wc; // Contrapeso en toneladas

    // Ángulo mínimo crítico (θ_crit): el ángulo por debajo del cual la grúa vuelca
    // cos(θ) = (Wc * dc / FS) / ((W_tip + W_b * β) * L)
    // Para ángulo mínimo, asumimos carga máxima en punta
    let thetaMin = this.THETA_MIN_MECANICO;

    if (Wc_t > 0 && L > 0) {
      // Sin carga (W_tip = 0), calculamos el ángulo mínimo de operación segura
      const numerador = (Wc_t * d_c) / FS;
      const denominador = (W_b * this.BETA) * L;

      if (denominador > 0) {
        const cosTheta = numerador / denominador;
        if (cosTheta >= 1) {
          thetaMin = 0; // Pluma puede estar horizontal
        } else if (cosTheta > 0) {
          thetaMin = Math.acos(cosTheta) * (180 / Math.PI); // Radianes a grados
        } else {
          thetaMin = 90; // No puede operar
        }
      }
    }

    // Ángulo máximo: límite mecánico o calculado
    const thetaMax = this.THETA_MAX_MECANICO;

    // === CAPACIDAD EN PUNTA ===
    // W_tip_max = (Wc * dc / FS) / (L * cos(θ)) - W_b * β
    // Calculamos para θ = 0 (pluma horizontal, peor caso)
    let capacidadPunta = 0;

    if (Wc_t > 0 && L > 0) {
      const theta_rad = thetaMin * (Math.PI / 180); // Convertir a radianes
      const cosTheta = Math.cos(theta_rad);

      if (cosTheta > 0) {
        capacidadPunta = ((Wc_t * d_c) / FS) / (L * cosTheta) - (W_b * this.BETA);
        capacidadPunta = Math.max(0, capacidadPunta); // No puede ser negativa
      }
    }

    // === CONTRAPESO SUGERIDO (wcDesign) ===
    // W_c_req = (W_tip + W_b * β) * L * cos(θ) * FS / dc
    // Asumimos una carga objetivo típica de 2 toneladas en punta
    const W_tip_goal = 2; // toneladas (carga objetivo)
    const theta_design = 0; // grados (pluma horizontal)
    const cosTheta_design = Math.cos(theta_design * Math.PI / 180);

    let wcSugerido = 0;
    if (d_c > 0 && L > 0) {
      wcSugerido = ((W_tip_goal + W_b * this.BETA) * L * cosTheta_design * FS) / d_c;
    }

    this.calculoFisica.wcDesign = parseFloat(wcSugerido.toFixed(2));

    // === ACTUALIZAR CAMPOS DEL FORMULARIO ===
    this.form.get('anguloMin')?.setValue(parseFloat(thetaMin.toFixed(1)));
    this.form.get('anguloMax')?.setValue(parseFloat(thetaMax.toFixed(1)));
    this.form.get('capacidadPunta')?.setValue(parseFloat(capacidadPunta.toFixed(2)));
    this.form.get('pesoPluma')?.setValue(parseFloat(W_b.toFixed(2)));
    this.form.get('contraplumaPeso')?.setValue(parseFloat(W_cp.toFixed(2)));
    this.form.get('capacidadMaxContrapesos')?.setValue(parseFloat(capacidadMaxContrapesos.toFixed(2)));

    // === ADVERTENCIAS ===
    if (this.calculoFisica.wcDesign > 25) {
      this.calculoFisica.advertencia = 'Req. Refuerzos';
    } else if (thetaMin > 45) {
      this.calculoFisica.advertencia = 'Ángulo mínimo alto';
    } else {
      this.calculoFisica.advertencia = '';
    }
  }

  aplicarSugerido() {
    // Force update directly to control
    this.form.get('contrapeso')?.setValue(this.calculoFisica.wcDesign);
    this.form.get('contrapeso')?.markAsDirty();
  }

  save() {
    if (this.form.invalid) return;

    // Ensure all jib parts are combined properly
    const allJibParts = [...this.seccionesPluma, ...this.seccionesContrapluma];

    // Use getRawValue() to include disabled fields (alturaTotal, largoPluma, etc.)
    const formVal = this.form.getRawValue();

    // Build payload excluding fields not accepted by backend (factorSeguridad)
    const payload = {
      tipoPluma: formVal.tipoPluma,
      base: formVal.base,
      alturaTotal: parseFloat(formVal.alturaTotal) || 0,
      largoPluma: parseFloat(formVal.largoPluma) || 0,
      contraplumaLargo: parseFloat(formVal.contraplumaLargo) || 0,
      contrapeso: parseFloat(formVal.contrapeso) || 0,
      // Nuevos campos de especificaciones técnicas (calculados automáticamente)
      anguloMin: parseFloat(formVal.anguloMin) || 0,
      anguloMax: parseFloat(formVal.anguloMax) || 0,
      capacidadPunta: parseFloat(formVal.capacidadPunta) || 0,
      pesoPluma: parseFloat(formVal.pesoPluma) || 0,
      contraplumaPeso: parseFloat(formVal.contraplumaPeso) || 0,
      capacidadMaxContrapesos: parseFloat(formVal.capacidadMaxContrapesos) || 0,
      // Arrays de secciones
      seccionesTorre: this.seccionesTorre,
      seccionesPluma: allJibParts
    };

    console.log('Sending Payload:', payload);

    if (this.isEditing) {
      this.equiposService.updateConfiguracion(this.equipoId, payload).subscribe({
        next: (res) => this.dialogRef.close(res),
        error: (err) => console.error('Error updating:', err)
      });
    }
    else {
      this.equiposService.createConfiguracion(this.equipoId, payload).subscribe({
        next: (res) => this.dialogRef.close(res),
        error: (err) => console.error('Error creating:', err)
      });
    }
  }
}
