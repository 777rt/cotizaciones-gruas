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
    <!-- Sidebar Menu - Fijo y siempre visible -->
    <aside class="sidebar-menu" [class.open]="sidebarOpen">
        <div class="sidebar-header">
            <h2>Menú Admin</h2>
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
            <button class="logout-btn" (click)="logout()">
                <mat-icon>logout</mat-icon> Cerrar Sesión
            </button>
        </div>
    </aside>
    <div class="sidebar-backdrop" *ngIf="sidebarOpen" (click)="toggleSidebar()"></div>

    <div class="main-content-wrapper">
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
</div>
    `,
    styles: [`
        :host { display: block; background: var(--bg-light); min-height: 100vh; padding: 0; }

        /* Main Wrapper */
        .main-content-wrapper {
            margin-left: 280px;
            width: calc(100% - 280px);
            min-height: 100vh;
            padding: 24px;
            box-sizing: border-box;
            background: var(--bg-light);
        }

        /* Sidebar Styles */
        .sidebar-menu {
            position: fixed;
            top: 0;
            left: 0;
            width: 280px;
            height: 100vh;
            background: #ffffff;
            box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
            z-index: 999;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
        }

        .sidebar-header { padding: 2rem 1.5rem; border-bottom: 1px solid #e2e8f0; }
        .sidebar-header h2 { color: #1e293b; margin: 0; font-size: 1.5rem; }

        .sidebar-nav { flex: 1; padding: 1rem 0; }
        .sidebar-nav ul { list-style: none; padding: 0; margin: 0; }
        .sidebar-nav a {
            display: flex; align-items: center; padding: 1rem 1.5rem;
            color: #64748b; text-decoration: none; transition: all 0.2s;
            cursor: pointer; border-left: 3px solid transparent;
        }
        .sidebar-nav a:hover { background: rgba(61, 130, 219, 0.08); color: #3b82f6; border-left-color: #3b82f6; }
        .sidebar-nav a.active { background: rgba(61, 130, 219, 0.12); color: #3b82f6; font-weight: 600; border-left-color: #3b82f6; }
        .sidebar-nav .icon { margin-right: 0.75rem; font-size: 1.2rem; }
        .sidebar-nav li.divider { height: 1px; background: #e2e8f0; margin: 1rem 0; }

        .sidebar-footer { padding: 1.5rem; border-top: 1px solid #e2e8f0; }
        .user-info {
            display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;
            padding: 0.75rem; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;
        }
        .user-info .avatar {
            width: 40px; height: 40px; border-radius: 50%; background: #3b82f6;
            color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;
        }
        .user-info .details { display: flex; flex-direction: column; }
        .user-info .name { font-weight: 600; font-size: 0.95rem; color: #1e293b; }
        .user-info .role { font-size: 0.8rem; color: #64748b; }

        .logout-btn {
            width: 100%; padding: 0.75rem; background: white; border: 1px solid #e2e8f0;
            color: #64748b; border-radius: 8px; cursor: pointer; display: flex;
            align-items: center; justify-content: center; gap: 0.5rem; font-weight: 500;
        }
        .logout-btn:hover { background: #fee2e2; border-color: #ef4444; color: #ef4444; }

        /* Responsive Sidebar */
        @media (max-width: 768px) {
            .main-content-wrapper { margin-left: 0; width: 100%; padding: 16px; }
            .sidebar-menu { transform: translateX(-100%); transition: transform 0.3s ease; display: flex; }
            .sidebar-menu.open { transform: translateX(0); }
            .menu-toggle-btn { display: flex !important; }
            .sidebar-backdrop { display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 998; }
        }
        .sidebar-backdrop { display: none; }
        .menu-toggle-btn {
            display: none; background: var(--primary); color: white; border: none;
            width: 44px; height: 44px; border-radius: var(--radius-md); cursor: pointer;
            align-items: center; justify-content: center; transition: all 0.2s;
        }
        .menu-toggle-btn:hover { background: var(--primary-dark); }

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

    // Sidebar properties
    userName = '';
    userRole = '';
    sidebarOpen = false;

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
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.email || 'Usuario';
            this.userRole = user.rol || 'Sin rol';
        }

        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.equipoId = +id;
            this.loadEquipo();
        }
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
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
