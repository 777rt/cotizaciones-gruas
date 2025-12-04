import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CreateClientRequest } from '../../services/clients.service';
import { REGIONES_CHILE, Region, Ciudad, Comuna } from '../../../../shared/data/chile-locations.data';

@Component({
    selector: 'app-client-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="client-form">
        <div class="form-grid">
            <!-- Identificación -->
            <section class="form-section">
                <h3>🏢 Identificación</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>RUT <span class="required">*</span></label>
                        <input type="text" formControlName="rut" placeholder="12.345.678-9" [class.error]="isInvalid('rut')">
                        <span class="error-msg" *ngIf="isInvalid('rut')">RUT inválido o requerido</span>
                    </div>
                    <div class="form-group">
                        <label>Nombre Fantasía <span class="required">*</span></label>
                        <input type="text" formControlName="nombreFantasia" placeholder="Ej: Constructora ABC" [class.error]="isInvalid('nombreFantasia')">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Razón Social <span class="required">*</span></label>
                        <input type="text" formControlName="razonSocial" placeholder="Ej: Inversiones ABC SpA" [class.error]="isInvalid('razonSocial')">
                    </div>
                    <div class="form-group">
                        <label>Giro</label>
                        <input type="text" formControlName="giro" placeholder="Ej: Construcción de edificios">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Email Corporativo</label>
                        <input type="email" formControlName="email" placeholder="contacto@empresa.cl">
                    </div>
                    <div class="form-group">
                        <label>Teléfono</label>
                        <input type="tel" formControlName="telefono" placeholder="+56 9 1234 5678">
                    </div>
                </div>
            </section>

            <!-- Ubicación -->
            <section class="form-section">
                <h3>📍 Ubicación</h3>
                <div class="form-row">
                    <div class="form-group full-width">
                        <label>Dirección</label>
                        <input type="text" formControlName="direccion" placeholder="Av. Principal 123, Piso 5">
                    </div>
                </div>
                <div class="form-row three-cols">
                    <div class="form-group">
                        <label>Región</label>
                        <select formControlName="region" (change)="onRegionChange()">
                            <option value="">Seleccione región</option>
                            <option *ngFor="let region of regiones" [value]="region.nombre">
                                {{ region.nombre }}
                            </option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Ciudad</label>
                        <select formControlName="ciudad" (change)="onCiudadChange()">
                            <option value="">Seleccione ciudad</option>
                            <option *ngFor="let ciudad of ciudadesDisponibles" [value]="ciudad.nombre">
                                {{ ciudad.nombre }}
                            </option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Comuna</label>
                        <select formControlName="comuna">
                            <option value="">Seleccione comuna</option>
                            <option *ngFor="let comuna of comunasDisponibles" [value]="comuna.nombre">
                                {{ comuna.nombre }}
                            </option>
                        </select>
                    </div>
                </div>
            </section>

            <!-- Contacto -->
            <section class="form-section">
                <h3>📞 Contacto Principal</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>Nombre Contacto</label>
                        <input type="text" formControlName="contactoNombre" placeholder="Juan Pérez">
                    </div>
                    <div class="form-group">
                        <label>Email Contacto</label>
                        <input type="email" formControlName="contactoEmail" placeholder="juan@empresa.com">
                    </div>
                    <div class="form-group">
                        <label>Teléfono Contacto</label>
                        <input type="tel" formControlName="contactoTelefono" placeholder="+569 1234 5678">
                    </div>
                </div>
            </section>
        </div>

        <div class="form-actions">
            <button type="button" class="btn-secondary" routerLink="/clientes">Cancelar</button>
            <button type="submit" class="btn-primary" [disabled]="form.invalid || loading">
                <span *ngIf="loading" class="spinner-small"></span>
                {{ isEdit ? 'Guardar Cambios' : 'Crear Cliente' }}
            </button>
        </div>
    </form>
    `,
    styles: [`
        .client-form { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); max-width: 1000px; margin: 0 auto; }
        .form-section { margin-bottom: 2rem; border-bottom: 1px solid #e2e8f0; padding-bottom: 1.5rem; }
        .form-section:last-child { border-bottom: none; }
        h3 { color: var(--primary-color); font-size: 1.1rem; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; }
        
        .form-row { display: flex; gap: 1.5rem; margin-bottom: 1rem; }
        .form-row.three-cols { display: grid; grid-template-columns: 1fr 1fr 1fr; }
        .form-group { flex: 1; display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group.full-width { width: 100%; }
        
        label { font-weight: 500; color: var(--text-secondary); font-size: 0.9rem; }
        .required { color: #ef4444; }
        
        input, select { padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.95rem; transition: border-color 0.2s; background: white; }
        input:focus, select:focus { outline: none; border-color: var(--primary-color); box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); }
        input.error { border-color: #ef4444; }
        select:disabled { background: #f1f5f9; cursor: not-allowed; }
        
        .error-msg { color: #ef4444; font-size: 0.8rem; }
        
        .form-actions { 
            display: flex; 
            justify-content: flex-end; 
            gap: 1rem; 
            margin-top: 2rem; 
            padding-top: 1.5rem;
            border-top: 1px solid #e2e8f0;
        }
        .btn-primary, .btn-secondary { 
            padding: 0.75rem 1.5rem; 
            border-radius: 8px; 
            font-weight: 600; 
            cursor: pointer; 
            border: none; 
            transition: all 0.2s;
            font-size: 1rem;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 140px;
        }
        .btn-primary { 
            background: #2563eb; 
            color: white; 
            box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
        }
        .btn-primary:hover:not(:disabled) { 
            background: #1d4ed8;
            transform: translateY(-2px); 
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4); 
        }
        .btn-primary:disabled { 
            opacity: 0.6; 
            cursor: not-allowed; 
            background: #94a3b8;
        }
        .btn-secondary { 
            background: #f1f5f9; 
            color: #475569; 
            border: 1px solid #e2e8f0;
        }
        .btn-secondary:hover { 
            background: #e2e8f0; 
            border-color: #cbd5e1;
        }
        
        .spinner-small { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.6s linear infinite; margin-right: 0.5rem; }
        @keyframes spin { to { transform: rotate(360deg); } }
    `]
})
export class ClientFormComponent implements OnInit {
    @Input() initialData: any = null;
    @Input() isEdit = false;
    @Input() loading = false;
    @Output() save = new EventEmitter<CreateClientRequest>();

    form: FormGroup;
    regiones: Region[] = REGIONES_CHILE;
    ciudadesDisponibles: Ciudad[] = [];
    comunasDisponibles: Comuna[] = [];

    constructor(private fb: FormBuilder) {
        this.form = this.fb.group({
            rut: ['', [Validators.required]],
            nombreFantasia: ['', Validators.required],
            razonSocial: ['', Validators.required],
            giro: [''],
            email: ['', [Validators.email]],
            telefono: [''],
            direccion: [''],
            region: [''],
            ciudad: [{ value: '', disabled: true }],
            comuna: [{ value: '', disabled: true }],
            contactoNombre: [''],
            contactoEmail: ['', [Validators.email]],
            contactoTelefono: ['']
        });
    }

    ngOnInit() {
        if (this.initialData) {
            this.form.patchValue(this.initialData);

            // Si hay datos iniciales, cargar las ciudades y comunas correspondientes
            if (this.initialData.region) {
                this.loadCiudadesByRegion(this.initialData.region);
                if (this.initialData.ciudad) {
                    this.loadComunasByCiudad(this.initialData.region, this.initialData.ciudad);
                }
            }

            if (this.isEdit) {
                this.form.get('rut')?.disable(); // No permitir editar RUT
            }
        }
    }

    onRegionChange() {
        const regionNombre = this.form.get('region')?.value;
        this.form.patchValue({ ciudad: '', comuna: '' });
        this.ciudadesDisponibles = [];
        this.comunasDisponibles = [];

        if (regionNombre) {
            this.loadCiudadesByRegion(regionNombre);
            this.form.get('ciudad')?.enable();
        } else {
            this.form.get('ciudad')?.disable();
            this.form.get('comuna')?.disable();
        }
    }

    onCiudadChange() {
        const regionNombre = this.form.get('region')?.value;
        const ciudadNombre = this.form.get('ciudad')?.value;
        this.form.patchValue({ comuna: '' });
        this.comunasDisponibles = [];

        if (regionNombre && ciudadNombre) {
            this.loadComunasByCiudad(regionNombre, ciudadNombre);
            this.form.get('comuna')?.enable();
        } else {
            this.form.get('comuna')?.disable();
        }
    }

    private loadCiudadesByRegion(regionNombre: string) {
        const region = this.regiones.find(r => r.nombre === regionNombre);
        if (region) {
            this.ciudadesDisponibles = region.ciudades;
        }
    }

    private loadComunasByCiudad(regionNombre: string, ciudadNombre: string) {
        const region = this.regiones.find(r => r.nombre === regionNombre);
        if (region) {
            const ciudad = region.ciudades.find(c => c.nombre === ciudadNombre);
            if (ciudad) {
                this.comunasDisponibles = ciudad.comunas;
            }
        }
    }

    isInvalid(field: string): boolean {
        const control = this.form.get(field);
        return !!(control && control.invalid && (control.dirty || control.touched));
    }

    onSubmit() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            this.save.emit(formData);
        } else {
            this.form.markAllAsTouched();
        }
    }
}
