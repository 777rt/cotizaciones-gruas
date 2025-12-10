import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { EquiposService, Equipo, TipoEquipo, EstadoEquipo, CreateEquipoRequest } from '../../services/equipos.service';
import { AuthService } from '../../../../auth/services/auth.service';

@Component({
    selector: 'app-equipo-form',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, MatIconModule],
    template: `
    <div class="form-container">
        <header class="page-header">
            <div class="header-left">
                <button class="btn-back" (click)="goBack()">
                    <mat-icon>arrow_back</mat-icon>
                </button>
                <div class="header-content">
                    <h1>{{ isEditMode ? 'Editar Equipo' : 'Nuevo Equipo' }}</h1>
                    <p>{{ isEditMode ? 'Modifica los datos del equipo' : 'Ingresa los datos del nuevo equipo' }}</p>
                </div>
            </div>
        </header>

        <div class="form-card">
            <form [formGroup]="equipoForm" (ngSubmit)="onSubmit()">
                <!-- Nombre -->
                <div class="form-group">
                    <label for="nombre">Nombre del Equipo *</label>
                    <input type="text" id="nombre" formControlName="nombre" placeholder="Ej: Grúa Torre GTK-500">
                    <span class="error" *ngIf="equipoForm.get('nombre')?.touched && equipoForm.get('nombre')?.hasError('required')">
                        El nombre es requerido
                    </span>
                </div>

                <!-- Tipo -->
                <div class="form-group">
                    <label for="tipo">Tipo de Equipo *</label>
                    <select id="tipo" formControlName="tipo">
                        <option value="">Seleccione un tipo</option>
                        <option *ngFor="let tipo of tipoOptions" [value]="tipo.value">{{ tipo.label }}</option>
                    </select>
                    <span class="error" *ngIf="equipoForm.get('tipo')?.touched && equipoForm.get('tipo')?.hasError('required')">
                        El tipo es requerido
                    </span>
                </div>

                <!-- Fila de Altura y Capacidad -->
                <div class="form-row">
                    <div class="form-group">
                        <label for="alturaMax">Altura Máxima (metros) *</label>
                        <input type="number" id="alturaMax" formControlName="alturaMax" step="0.01" min="0" placeholder="Ej: 50.00">
                        <span class="error" *ngIf="equipoForm.get('alturaMax')?.touched && equipoForm.get('alturaMax')?.hasError('required')">
                            La altura máxima es requerida
                        </span>
                    </div>
                    <div class="form-group">
                        <label for="capacidadMax">Capacidad Máxima (toneladas) *</label>
                        <input type="number" id="capacidadMax" formControlName="capacidadMax" step="0.01" min="0" placeholder="Ej: 10.00">
                        <span class="error" *ngIf="equipoForm.get('capacidadMax')?.touched && equipoForm.get('capacidadMax')?.hasError('required')">
                            La capacidad máxima es requerida
                        </span>
                    </div>
                </div>

                <!-- Descripción -->
                <div class="form-group">
                    <label for="descripcion">Descripción</label>
                    <textarea id="descripcion" formControlName="descripcion" rows="3" placeholder="Descripción del equipo (opcional)"></textarea>
                </div>

                <!-- Estado (solo en modo edición) -->
                <div class="form-group" *ngIf="isEditMode">
                    <label for="estado">Estado</label>
                    <select id="estado" formControlName="estado">
                        <option value="OPERATIVA">Operativa</option>
                        <option value="MANTENCION">Mantención</option>
                        <option value="FUERA_SERVICIO">Fuera de Servicio</option>
                        <option value="BAJA">Baja</option>
                    </select>
                </div>

                <!-- Acciones -->
                <div class="form-actions">
                    <button type="button" class="btn-secondary" (click)="goBack()">Cancelar</button>
                    <button type="submit" class="btn-primary" [disabled]="equipoForm.invalid || loading">
                        <mat-icon *ngIf="!loading">save</mat-icon>
                        <span *ngIf="loading">Guardando...</span>
                        <span *ngIf="!loading">{{ isEditMode ? 'Actualizar' : 'Crear' }} Equipo</span>
                    </button>
                </div>

                <!-- Mensaje de error -->
                <div class="error-message" *ngIf="errorMessage">
                    {{ errorMessage }}
                </div>
            </form>
        </div>
    </div>
    `,
    styles: [`
        :host { display: block; background: var(--bg-light); min-height: 100vh; padding: 24px; }

        .form-container { max-width: 800px; margin: 0 auto; }

        .page-header { display: flex; align-items: center; margin-bottom: 32px; }
        .header-left { display: flex; align-items: center; gap: 16px; }
        .header-content h1 { font-size: 28px; font-weight: 700; color: var(--text-dark); margin: 0 0 4px 0; }
        .header-content p { color: var(--text-muted); margin: 0; font-size: 14px; }

        .btn-back {
            background: var(--bg-white);
            border: 1px solid var(--border-light);
            width: 44px;
            height: 44px;
            border-radius: var(--radius-md);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all var(--transition-fast);
        }
        .btn-back:hover { background: var(--bg-light); border-color: var(--primary); }
        .btn-back mat-icon { color: var(--text-secondary); }

        .form-card {
            background: var(--bg-white);
            border-radius: var(--radius-lg);
            padding: 32px;
            box-shadow: var(--shadow-sm);
        }

        .form-group { margin-bottom: 24px; }
        .form-group label { display: block; font-weight: 500; color: var(--text-dark); margin-bottom: 8px; font-size: 14px; }

        .form-group input,
        .form-group select,
        .form-group textarea {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid var(--border-light);
            border-radius: var(--radius-md);
            font-size: 14px;
            background: var(--bg-white);
            color: var(--text-dark);
            transition: all var(--transition-fast);
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(61, 130, 219, 0.15);
        }

        .form-group .error { display: block; color: var(--danger); font-size: 12px; margin-top: 4px; }

        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }

        .form-actions { display: flex; gap: 16px; justify-content: flex-end; margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border-light); }

        .btn-primary {
            background: var(--primary);
            color: var(--text-light);
            border: none;
            padding: 12px 24px;
            border-radius: var(--radius-md);
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all var(--transition-fast);
        }
        .btn-primary:hover:not(:disabled) { background: var(--primary-dark); transform: translateY(-1px); box-shadow: var(--shadow-lg); }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-primary mat-icon { color: var(--text-light); font-size: 20px; width: 20px; height: 20px; }

        .btn-secondary {
            background: var(--bg-white);
            border: 1px solid var(--border-light);
            color: var(--text-secondary);
            padding: 12px 24px;
            border-radius: var(--radius-md);
            font-weight: 500;
            cursor: pointer;
            transition: all var(--transition-fast);
        }
        .btn-secondary:hover { background: var(--bg-light); border-color: var(--border-color); }

        .error-message {
            background: var(--danger-light);
            border: 1px solid var(--danger);
            color: var(--danger);
            padding: 12px 16px;
            border-radius: var(--radius-md);
            margin-top: 16px;
            font-size: 14px;
        }
    `]
})
export class EquipoFormComponent implements OnInit {
    equipoForm: FormGroup;
    isEditMode = false;
    equipoId: number | null = null;
    loading = false;
    errorMessage = '';

    tipoOptions = [
        { value: TipoEquipo.GRUA_TORRE, label: 'Grúa Torre' },
        { value: TipoEquipo.GRUA_MOVIL, label: 'Grúa Móvil' },
        { value: TipoEquipo.PLUMA, label: 'Pluma' },
        { value: TipoEquipo.EQUIPO_APOYO, label: 'Equipo de Apoyo' },
        { value: TipoEquipo.OTRO, label: 'Otro' }
    ];

    constructor(
        private fb: FormBuilder,
        private equiposService: EquiposService,
        private router: Router,
        private route: ActivatedRoute,
        private authService: AuthService
    ) {
        this.equipoForm = this.fb.group({
            nombre: ['', [Validators.required, Validators.maxLength(150)]],
            tipo: ['', Validators.required],
            alturaMax: ['', [Validators.required, Validators.min(0)]],
            capacidadMax: ['', [Validators.required, Validators.min(0)]],
            descripcion: [''],
            estado: ['OPERATIVA']
        });
    }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.equipoId = +id;
            this.loadEquipo();
        }
    }

    loadEquipo(): void {
        if (!this.equipoId) return;

        this.loading = true;
        this.equiposService.findOne(this.equipoId).subscribe({
            next: (equipo) => {
                this.equipoForm.patchValue({
                    nombre: equipo.nombre,
                    tipo: equipo.tipo,
                    alturaMax: equipo.alturaMax,
                    capacidadMax: equipo.capacidadMax,
                    descripcion: equipo.descripcion || '',
                    estado: equipo.estado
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

        if (this.isEditMode && this.equipoId) {
            // Para edición, enviamos todos los campos con valores parseados
            const updateData = {
                nombre: formData.nombre,
                tipo: formData.tipo,
                alturaMax: parseFloat(formData.alturaMax) || 0,
                capacidadMax: parseFloat(formData.capacidadMax) || 0,
                descripcion: formData.descripcion || null,
                estado: formData.estado
            };

            this.equiposService.update(this.equipoId, updateData).subscribe({
                next: () => {
                    this.router.navigate(['/equipos']);
                },
                error: (err) => {
                    console.error('Error updating equipo', err);
                    this.errorMessage = this.getErrorMessage(err);
                    this.loading = false;
                }
            });
        } else {
            // Para creación
            const createData: CreateEquipoRequest = {
                nombre: formData.nombre,
                tipo: formData.tipo,
                alturaMax: parseFloat(formData.alturaMax) || 0,
                capacidadMax: parseFloat(formData.capacidadMax) || 0,
                descripcion: formData.descripcion || undefined
            };

            this.equiposService.create(createData).subscribe({
                next: () => {
                    this.router.navigate(['/equipos']);
                },
                error: (err) => {
                    console.error('Error creating equipo', err);
                    this.errorMessage = this.getErrorMessage(err);
                    this.loading = false;
                }
            });
        }
    }

    getErrorMessage(err: any): string {
        if (err.error?.message) {
            if (Array.isArray(err.error.message)) {
                return err.error.message.map((e: any) => e.constraints ? Object.values(e.constraints).join(', ') : e).join('. ');
            }
            return err.error.message;
        }
        return 'Error al procesar la solicitud';
    }

    goBack(): void {
        this.router.navigate(['/equipos']);
    }
}
