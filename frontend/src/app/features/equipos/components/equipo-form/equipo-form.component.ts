import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { EquiposService, Equipo, TipoEquipo, EstadoEquipo, CreateEquipoRequest, NivelTrabajo } from '../../services/equipos.service';
import { AuthService } from '../../../../auth/services/auth.service';

import { SidebarComponent } from '../../../../shared/components/sidebar/sidebar.component';

@Component({
    selector: 'app-equipo-form',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, MatIconModule, SidebarComponent],
    template: `
    <app-sidebar [isOpen]="sidebarOpen" (toggle)="toggleSidebar()"></app-sidebar>
    <div class="sidebar-backdrop" *ngIf="sidebarOpen" (click)="toggleSidebar()"></div>

    <div class="main-content-wrapper" [class.sidebar-open]="sidebarOpen">
        <div class="form-container">
            <header class="page-header">
                <div class="header-left">
                    <button class="menu-toggle-btn" (click)="toggleSidebar()">
                        <mat-icon>menu</mat-icon>
                    </button>
                    <button class="btn-back" (click)="goBack()">
                        <mat-icon>arrow_back</mat-icon>
                    </button>
                    <div class="header-content">
                        <h1>{{ isEditMode ? 'Editar Equipo' : 'Nuevo Equipo' }}</h1>
                        <p>{{ isEditMode ? 'Modifica los datos del equipo' : 'Ingresa los datos del nuevo equipo' }}</p>
                    </div>
                </div>
            </header>

            <form [formGroup]="equipoForm" (ngSubmit)="onSubmit()">
                <!-- SECCIÓN 1: DATOS GENERALES -->
                <div class="form-card">
                    <h3>Datos Generales</h3>
                    <div class="form-row">
                        <div class="form-group full-width">
                            <label for="nombre">Nombre / Identificador *</label>
                            <input type="text" id="nombre" formControlName="nombre" placeholder="Ej: Grúa Torre GTK-500">
                            <span class="error" *ngIf="equipoForm.get('nombre')?.touched && equipoForm.get('nombre')?.hasError('required')">
                                El nombre es requerido
                            </span>
                        </div>
                    </div>

                    <div class="form-row three-cols">
                        <div class="form-group">
                            <label for="tipo">Tipo de Equipo *</label>
                            <select id="tipo" formControlName="tipo">
                                <option value="">Seleccione un tipo</option>
                                <option *ngFor="let tipo of tipoOptions" [value]="tipo.value">{{ tipo.label }}</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="marca">Marca</label>
                            <input type="text" id="marca" formControlName="marca" placeholder="Ej: Liebherr">
                        </div>
                        <div class="form-group">
                            <label for="modelo">Modelo</label>
                            <input type="text" id="modelo" formControlName="modelo" placeholder="Ej: 280 EC-H 12">
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="foto">URL de Foto (Opcional)</label>
                        <input type="url" id="foto" formControlName="foto" placeholder="https://ejemplo.com/imagen.jpg">
                    </div>

                    <div class="form-group" *ngIf="isEditMode">
                        <label for="estado">Estado Operativo</label>
                        <select id="estado" formControlName="estado">
                            <option value="OPERATIVA">Operativa</option>
                            <option value="MANTENCION">Mantención</option>
                            <option value="FUERA_SERVICIO">Fuera de Servicio</option>
                            <option value="BAJA">Baja</option>
                        </select>
                    </div>
                </div>

                <!-- SECCIÓN 2: ESPECIFICACIONES TÉCNICAS -->
                <div class="form-card">
                    <h3>Especificaciones Ténicas</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="alturaMax">Altura Máxima (m) *</label>
                            <input type="number" id="alturaMax" formControlName="alturaMax" step="0.01" min="0">
                        </div>
                        <div class="form-group">
                            <label for="capacidadMax">Capacidad Máxima (t) *</label>
                            <input type="number" id="capacidadMax" formControlName="capacidadMax" step="0.01" min="0">
                        </div>
                    </div>

                    <div class="form-row three-cols">
                         <div class="form-group">
                            <label for="alcance">Alcance / Amplitud Máx (m)</label>
                            <input type="number" id="alcance" formControlName="amplitudMax" step="0.01" min="0">
                        </div>
                        <div class="form-group">
                            <label for="momento">Momento Nominal (tm)</label>
                            <input type="number" id="momento" formControlName="momentoNominal" step="0.01" min="0">
                        </div>
                         <div class="form-group">
                            <label for="nivelTrabajo">Nivel de Trabajo (ISO)</label>
                            <select id="nivelTrabajo" formControlName="nivelTrabajo">
                                <option value="">Seleccione...</option>
                                <option *ngFor="let nivel of nivelTrabajoOptions" [value]="nivel">{{ nivel }}</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-row three-cols">
                        <div class="form-group">
                             <label for="anioFabricacion">Año Fabricación</label>
                             <input type="number" id="anioFabricacion" formControlName="anioFabricacion" placeholder="Ej: 2022" min="1900">
                        </div>
                        <div class="form-group">
                             <label for="potencia">Potencia Nom. (kW)</label>
                             <input type="number" id="potencia" formControlName="potenciaNominal" step="0.01" min="0">
                        </div>
                        <div class="form-group">
                            <label for="combustible">Tipo Energía / Combustible</label>
                            <input type="text" id="combustible" formControlName="tipoCombustible" placeholder="Ej: Eléctrico, Diesel">
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="alimentacion">Alimentación Eléctrica</label>
                            <input type="text" id="alimentacion" formControlName="alimentacion" placeholder="Ej: 380V Trifásico">
                        </div>
                         <div class="form-group">
                            <label for="espacio">Espacio Montaje</label>
                            <input type="text" id="espacio" formControlName="espacioMontaje" placeholder="Ej: 6x6m">
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="pesoNominal">Peso Elevación Nominal (t)</label>
                            <input type="number" id="pesoNominal" formControlName="pesoElevacionNominal" step="0.01" min="0">
                        </div>
                        <div class="form-group">
                            <label for="pesoEfectivo">Peso Efectivo Elevación (t)</label>
                            <input type="number" id="pesoEfectivo" formControlName="pesoEfectivoElevacion" step="0.01" min="0">
                        </div>
                    </div>
                </div>

                <!-- SECCIÓN 3: DATOS FINANCIEROS -->
                <div class="form-card">
                    <h3>Datos Financieros y Costos</h3>
                    <div class="form-row three-cols">
                        <div class="form-group">
                            <label for="valorAdquisicion">Valor Adquisición (UF)</label>
                            <input type="number" id="valorAdquisicion" formControlName="valorAdquisicion" step="1" min="0">
                        </div>
                        <div class="form-group">
                            <label for="vidaUtil">Vida Útil (Años)</label>
                            <input type="number" id="vidaUtil" formControlName="vidaUtilAnios" step="1" min="0">
                        </div>
                        <div class="form-group">
                            <label for="seguro">Costo Seguro Anual (UF)</label>
                            <input type="number" id="seguro" formControlName="costoSeguroAnual" step="1" min="0">
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="mantMensual">Costo Mant. Mensual (UF)</label>
                            <input type="number" id="mantMensual" formControlName="costoMantenimientoMensual" step="1" min="0">
                        </div>
                        <div class="form-group">
                            <label for="operadorMensual">Costo Operador Mensual (UF)</label>
                            <input type="number" id="operadorMensual" formControlName="costoOperadorMensual" step="1" min="0">
                        </div>
                    </div>
                </div>

                <!-- SECCIÓN 4: INFORMACIÓN ADICIONAL -->
                <div class="form-card">
                    <h3>Información Adicional</h3>
                    <div class="form-group">
                        <label for="descripcion">Descripción / Notas</label>
                        <textarea id="descripcion" formControlName="descripcion" rows="4" placeholder="Descripción detallada del equipo..."></textarea>
                    </div>
                </div>

                <!-- ACCIONES -->
                <div class="form-actions-bar">
                    <button type="button" class="btn-secondary" (click)="goBack()">Cancelar</button>
                    <button type="submit" class="btn-primary" [disabled]="equipoForm.invalid || loading">
                        <mat-icon *ngIf="!loading">save</mat-icon>
                        <span *ngIf="loading">Guardando...</span>
                        <span *ngIf="!loading">{{ isEditMode ? 'Guardar Cambios' : 'Crear Equipo' }}</span>
                    </button>
                </div>

                <div class="error-message" *ngIf="errorMessage">
                    {{ errorMessage }}
                </div>
            </form>
        </div>
    </div>
    `,
    styles: [`
        :host { display: block; background: var(--bg-light); min-height: 100vh; padding: 0; }
        
        /* Layout */
        .main-content-wrapper { margin-left: 0; width: 100%; min-height: 100vh; padding: 24px; box-sizing: border-box; background: var(--bg-light); transition: margin-left 0.3s ease; padding-bottom: 80px; }
        @media (min-width: 1024px) {
            .main-content-wrapper { margin-left: 280px !important; width: calc(100% - 280px) !important; }
            .sidebar-backdrop, .menu-toggle-btn { display: none !important; }
        }
        @media (max-width: 1023px) {
            .main-content-wrapper.sidebar-open { margin-left: 0; }
            .sidebar-backdrop { display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 998; }
            .menu-toggle-btn { display: flex !important; }
        }

        .menu-toggle-btn { display: none; background: var(--primary); color: white; border: none; width: 44px; height: 44px; border-radius: 8px; cursor: pointer; align-items: center; justify-content: center; margin-right: 16px; }
        .form-container { max-width: 900px; margin: 0 auto; }
        .page-header { display: flex; align-items: center; margin-bottom: 32px; }
        .header-left { display: flex; align-items: center; gap: 16px; }
        .header-content h1 { font-size: 28px; font-weight: 700; color: var(--text-dark); margin: 0; }
        .header-content p { color: var(--text-muted); margin: 0; font-size: 14px; }
        
        .btn-back { background: var(--bg-white); border: 1px solid var(--border-light); width: 44px; height: 44px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .btn-back:hover { background: var(--bg-light); border-color: var(--primary); }
        
        .form-card { background: var(--bg-white); border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 24px; }
        .form-card h3 { margin-top: 0; margin-bottom: 20px; color: var(--text-dark); border-bottom: 1px solid var(--border-light); padding-bottom: 12px; font-size: 18px; }

        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 16px; }
        .form-row.three-cols { grid-template-columns: 1fr 1fr 1fr; }
        @media (max-width: 768px) { .form-row, .form-row.three-cols { grid-template-columns: 1fr; } }
        
        .form-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
        .form-group.full-width { grid-column: 1 / -1; }
        
        .form-group label { font-weight: 600; font-size: 18px; color: var(--text-dark); }
        .form-group input, .form-group select, .form-group textarea { padding: 12px 14px; border: 1px solid var(--border-light); border-radius: 6px; font-size: 18px; width: 100%; box-sizing: border-box; }
        .form-group input:focus, .form-group select:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(71, 101, 162, 0.1); }
        .error { color: var(--danger); font-size: 12px; margin-top: 4px; }

        .form-actions-bar { display: flex; gap: 16px; justify-content: flex-end; margin-top: 32px; }
        .btn-primary { background: var(--primary); color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-secondary { background: white; border: 1px solid var(--border-light); padding: 12px 24px; border-radius: 8px; cursor: pointer; }
        
        .error-message { background: #fee2e2; color: #ef4444; padding: 12px; border-radius: 8px; margin-top: 16px; }
    `]
})
export class EquipoFormComponent implements OnInit {
    equipoForm: FormGroup;
    isEditMode = false;
    equipoId: number | null = null;
    loading = false;
    errorMessage = '';
    sidebarOpen = false;

    // Opciones
    tipoOptions = [
        { value: TipoEquipo.GRUA_TORRE, label: 'Grúa Torre' },
        { value: TipoEquipo.GRUA_MOVIL, label: 'Grúa Móvil' },
        { value: TipoEquipo.PLUMA, label: 'Pluma' },
        { value: TipoEquipo.EQUIPO_APOYO, label: 'Equipo de Apoyo' },
        { value: TipoEquipo.OTRO, label: 'Otro' }
    ];

    nivelTrabajoOptions = Object.values(NivelTrabajo);

    constructor(
        private fb: FormBuilder,
        private equiposService: EquiposService,
        private router: Router,
        private route: ActivatedRoute,
        private authService: AuthService
    ) {
        this.equipoForm = this.fb.group({
            // Generales
            nombre: ['', [Validators.required, Validators.maxLength(150)]],
            tipo: ['', Validators.required],
            marca: [''],
            modelo: [''],
            foto: [''],
            estado: ['OPERATIVA'],

            // Técnicos
            alturaMax: [0, [Validators.required, Validators.min(0)]],
            capacidadMax: [0, [Validators.required, Validators.min(0)]],
            pesoElevacionNominal: [0, [Validators.min(0)]],
            pesoEfectivoElevacion: [0, [Validators.min(0)]],
            amplitudMax: [0, [Validators.min(0)]],
            momentoNominal: [0, [Validators.min(0)]],
            nivelTrabajo: [''],
            alimentacion: [''],
            tipoCombustible: [''],
            potenciaNominal: [0, [Validators.min(0)]],
            espacioMontaje: [''],
            anioFabricacion: [null, [Validators.min(1900), Validators.max(2100)]],

            // Financieros
            valorAdquisicion: [0, [Validators.min(0)]],
            vidaUtilAnios: [10, [Validators.min(0)]],
            costoSeguroAnual: [0, [Validators.min(0)]],
            costoMantenimientoMensual: [0, [Validators.min(0)]],
            costoOperadorMensual: [0, [Validators.min(0)]],

            // Info
            descripcion: ['']
        });
    }

    ngOnInit(): void {
        this.checkScreenSize();
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.equipoId = +id;
            this.loadEquipo();
        }
    }

    checkScreenSize() {
        if (window.innerWidth >= 1024) { this.sidebarOpen = true; }
    }

    toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }

    loadEquipo(): void {
        if (!this.equipoId) return;

        this.loading = true;
        this.equiposService.findOne(this.equipoId).subscribe({
            next: (equipo) => {
                this.equipoForm.patchValue({
                    nombre: equipo.nombre,
                    tipo: equipo.tipo,
                    marca: equipo.marca,
                    modelo: equipo.modelo,
                    foto: equipo.foto,
                    estado: equipo.estado,

                    alturaMax: equipo.alturaMax,
                    capacidadMax: equipo.capacidadMax,
                    pesoElevacionNominal: equipo.pesoElevacionNominal || 0,
                    pesoEfectivoElevacion: equipo.pesoEfectivoElevacion || 0,
                    amplitudMax: equipo.amplitudMax || 0,
                    momentoNominal: equipo.momentoNominal || 0,
                    nivelTrabajo: equipo.nivelTrabajo || '',
                    alimentacion: equipo.alimentacion || '',
                    tipoCombustible: equipo.tipoCombustible || '',
                    potenciaNominal: equipo.potenciaNominal || 0,
                    espacioMontaje: equipo.espacioMontaje || '',
                    anioFabricacion: equipo.anioFabricacion || null,

                    valorAdquisicion: equipo.valorAdquisicion || 0,
                    vidaUtilAnios: equipo.vidaUtilAnios || 10,
                    costoSeguroAnual: equipo.costoSeguroAnual || 0,
                    costoMantenimientoMensual: equipo.costoMantenimientoMensual || 0,
                    costoOperadorMensual: equipo.costoOperadorMensual || 0,

                    descripcion: equipo.descripcion
                });
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading equipo', err);
                this.errorMessage = 'Error al cargar el equipo';
                this.loading = false;
            }
        });
    }

    onSubmit(): void {
        if (this.equipoForm.invalid) return;

        this.loading = true;
        this.errorMessage = '';

        const formData = this.equipoForm.value;

        // Limpiar datos y asegurar números
        // Construir objeto data base
        const data: any = {
            nombre: formData.nombre,
            tipo: formData.tipo,
            alturaMax: parseFloat(formData.alturaMax) || 0,
            capacidadMax: parseFloat(formData.capacidadMax) || 0,
            estado: formData.estado
        };

        // Strings opcionales
        if (formData.marca) data.marca = formData.marca;
        if (formData.modelo) data.modelo = formData.modelo;
        if (formData.foto) data.foto = formData.foto;
        if (formData.descripcion) data.descripcion = formData.descripcion;
        if (formData.nivelTrabajo) data.nivelTrabajo = formData.nivelTrabajo;
        if (formData.alimentacion) data.alimentacion = formData.alimentacion;
        if (formData.tipoCombustible) data.tipoCombustible = formData.tipoCombustible;
        if (formData.espacioMontaje) data.espacioMontaje = formData.espacioMontaje;

        // Numéricos opcionales (evitar nulls si están vacíos)
        const numericFloatFields = [
            'pesoElevacionNominal', 'pesoEfectivoElevacion', 'amplitudMax', 'momentoNominal', 'potenciaNominal',
            'valorAdquisicion', 'costoSeguroAnual', 'costoMantenimientoMensual', 'costoOperadorMensual'
        ];

        numericFloatFields.forEach(field => {
            if (formData[field] !== null && formData[field] !== '' && formData[field] !== undefined) {
                data[field] = parseFloat(formData[field]);
            }
        });

        if (formData.vidaUtilAnios !== null && formData.vidaUtilAnios !== '' && formData.vidaUtilAnios !== undefined) {
            data.vidaUtilAnios = parseInt(formData.vidaUtilAnios, 10);
        }

        if (formData.anioFabricacion !== null && formData.anioFabricacion !== '' && formData.anioFabricacion !== undefined) {
            data.anioFabricacion = parseInt(formData.anioFabricacion, 10);
        }

        const request = this.isEditMode && this.equipoId
            ? this.equiposService.update(this.equipoId, data)
            : this.equiposService.create(data);

        request.subscribe({
            next: () => {
                this.router.navigate(['/equipos']);
            },
            error: (err) => {
                console.error('Error saving equipo', err);
                this.errorMessage = this.getErrorMessage(err);
                this.loading = false;
            }
        });
    }

    getErrorMessage(err: any): string {
        if (err.error?.message) {
            return Array.isArray(err.error.message)
                ? err.error.message.join('. ')
                : err.error.message;
        }
        return 'Error al procesar la solicitud';
    }

    goBack(): void {
        this.router.navigate(['/equipos']);
    }
}
