import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ContactsService, ContactRole } from '../../services/contacts.service';
import { ClientsService } from '../../../../features/clientes/services/clients.service';
import { CuentasService, Cuenta } from '../../../../features/cuentas/services/cuentas.service';

@Component({
    selector: 'app-contact-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule, MatIconModule],
    template: `
    <div class="page-container">
        <header class="page-header">
            <button class="btn-back" routerLink="/comercial/contactos">
                <mat-icon>arrow_back</mat-icon>
            </button>
            <div class="header-titles">
                <h1>{{ isEditing ? 'Editar Contacto' : 'Nuevo Contacto' }}</h1>
                <p>Información personal y asignación de roles</p>
            </div>
        </header>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form-grid">
            
            <!-- Datos Personales -->
            <div class="card full-width">
                <div class="card-header">
                    <h2>👤 Datos Personales</h2>
                </div>
                <div class="card-body grid-2">
                    <div class="form-group">
                        <label>Nombre *</label>
                        <input type="text" formControlName="nombre" placeholder="Ej: Juan">
                        <span class="error" *ngIf="isFieldInvalid('nombre')">Requerido</span>
                    </div>
                    <div class="form-group">
                        <label>Apellido *</label>
                        <input type="text" formControlName="apellido" placeholder="Ej: Pérez">
                        <span class="error" *ngIf="isFieldInvalid('apellido')">Requerido</span>
                    </div>
                    
                    <div class="form-group">
                        <label>Cargo / Rol Crítico *</label>
                        <select formControlName="cargo">
                            <option value="">Seleccione Rol</option>
                            <option *ngFor="let role of roles" [value]="role">{{ role }}</option>
                        </select>
                        <span class="error" *ngIf="isFieldInvalid('cargo')">Requerido</span>
                    </div>
                    
                    <div class="form-group">
                        <label>Fecha de Nacimiento</label>
                        <input type="date" formControlName="fecha_nacimiento">
                    </div>
                </div>
            </div>

            <!-- Contacto -->
            <div class="card half-width">
                <div class="card-header">
                    <h2>📞 Canales de Contacto</h2>
                </div>
                <div class="card-body grid-1">
                    <div class="form-group">
                        <label>Teléfono Móvil (WhatsApp) *</label>
                        <div class="input-prefix">
                            <span>📱</span>
                            <input type="text" formControlName="telefono" placeholder="+56 9 ...">
                        </div>
                        <span class="error" *ngIf="isFieldInvalid('telefono')">Requerido</span>
                    </div>
                    <div class="form-group">
                        <label>Correo Electrónico</label>
                        <div class="input-prefix">
                            <span>✉️</span>
                            <input type="email" formControlName="email" placeholder="juan@empresa.cl">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Asignación -->
            <div class="card half-width">
                <div class="card-header">
                    <h2>🏗️ Asignación Laboral</h2>
                </div>
                <div class="card-body grid-1">
                    <div class="form-group">
                        <label>Empresa (Cliente) *</label>
                        <select formControlName="cliente_id" (change)="onClienteChange()">
                            <option value="">Seleccione Empresa...</option>
                            <option *ngFor="let client of clients" [value]="client.id">
                                {{ client.razonSocial }}
                            </option>
                        </select>
                        <span class="error" *ngIf="isFieldInvalid('cliente_id')">Requerido</span>
                    </div>

                    <div class="form-group">
                        <label>Obras Asignadas (Cuentas)</label>
                        <div class="multi-select-box">
                            <label *ngFor="let cuenta of availableCuentas" class="checkbox-item">
                                <input type="checkbox" 
                                       [checked]="isCuentaSelected(cuenta.id)"
                                       (change)="toggleCuenta(cuenta.id, $event)">
                                <span>{{ cuenta.nombreProyecto }}</span>
                            </label>
                            <p *ngIf="availableCuentas.length === 0" class="empty-msg">
                                {{ form.get('cliente_id')?.value ? 'No hay obras activas para este cliente.' : 'Seleccione un cliente primero.' }}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="form-actions full-width">
                <button type="button" class="btn-secondary" routerLink="/comercial/contactos">Cancelar</button>
                <button type="submit" class="btn-primary" [disabled]="form.invalid || loading">
                    {{ isEditing ? 'Guardar Cambios' : 'Crear Contacto' }}
                </button>
            </div>
        </form>
    </div>
    `,
    styles: [`
        .page-container { padding: 24px; max-width: 1000px; margin: 0 auto; }
        .page-header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
        .btn-back { background: none; border: none; cursor: pointer; color: #64748b; }
        .header-titles h1 { margin: 0; font-size: 24px; color: #0f172a; }
        .header-titles p { margin: 0; color: #64748b; }
        
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .full-width { grid-column: span 2; }
        .half-width { grid-column: span 1; }
        
        .card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }
        .card-header { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; background: #f8fafc; }
        .card-header h2 { margin: 0; font-size: 16px; color: #334155; }
        .card-body { padding: 20px; }
        
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .grid-1 { display: grid; grid-template-columns: 1fr; gap: 16px; }
        
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 13px; font-weight: 500; color: #475569; }
        .form-group input, .form-group select {
            padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px;
        }
        .form-group input:focus, .form-group select:focus {
            outline: none; border-color: #3b82f6; ring: 2px solid #bfdbfe;
        }
        
        .error { color: #ef4444; font-size: 11px; }
        
        .input-prefix { display: flex; align-items: center; gap: 8px; border: 1px solid #cbd5e1; border-radius: 6px; padding: 0 12px; background: white; }
        .input-prefix input { border: none; padding: 8px 0; width: 100%; }
        .input-prefix input:focus { ring: none; }
        
        .multi-select-box {
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 10px;
            max-height: 150px;
            overflow-y: auto;
            background: #f8fafc;
        }
        .checkbox-item { display: flex; gap: 8px; padding: 4px 0; font-size: 14px; cursor: pointer; }
        .empty-msg { font-size: 12px; color: #94a3b8; font-style: italic; text-align: center; margin: 10px 0; }
        
        .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 20px; }
        .btn-primary { background: #2563eb; color: white; border: none; padding: 10px 24px; border-radius: 6px; cursor: pointer; font-weight: 500; }
        .btn-secondary { background: white; border: 1px solid #cbd5e1; color: #475569; padding: 10px 24px; border-radius: 6px; cursor: pointer; }
        
        .btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }
    `]
})
export class ContactFormComponent implements OnInit {
    form: FormGroup;
    loading = false;
    isEditing = false;
    contactId: number | null = null;

    clients: any[] = [];
    availableCuentas: Cuenta[] = [];
    selectedCuentaIds: Set<number> = new Set();

    roles = Object.values(ContactRole);

    constructor(
        private fb: FormBuilder,
        private contactsService: ContactsService,
        private clientsService: ClientsService,
        private cuentasService: CuentasService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.form = this.fb.group({
            nombre: ['', Validators.required],
            apellido: ['', Validators.required],
            cargo: ['', Validators.required],
            fecha_nacimiento: [''],
            telefono: ['', Validators.required],
            email: ['', [Validators.email]],
            cliente_id: ['', Validators.required],
            notas_generales: ['']
        });
    }

    ngOnInit(): void {
        this.loadClients();

        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditing = true;
            this.contactId = +id;
            this.loadContact(this.contactId);
        }
    }

    loadClients(): void {
        this.clientsService.getClients(1, 1000).subscribe(resp => {
            this.clients = resp.data;
        });
    }

    loadContact(id: number): void {
        this.loading = true;
        this.contactsService.findOne(id).subscribe({
            next: (contact) => {
                this.form.patchValue({
                    nombre: contact.nombre,
                    apellido: contact.apellido,
                    cargo: contact.cargo,
                    telefono: contact.telefono,
                    email: contact.email,
                    cliente_id: contact.cliente ? contact.cliente.id : contact.cliente_id,
                    fecha_nacimiento: contact.fecha_nacimiento
                });

                // Load linked accounts
                if (contact.cuentas) {
                    contact.cuentas.forEach((c: any) => this.selectedCuentaIds.add(c.id));
                }

                // Trigger accounts load based on client
                this.onClienteChange(false); // false = don't clear selected
                this.loading = false;
            },
            error: (err) => {
                console.error(err);
                this.loading = false;
            }
        });
    }

    onClienteChange(clearSelected = true): void {
        const clientId = this.form.get('cliente_id')?.value;
        if (clearSelected) {
            this.selectedCuentaIds.clear(); // Clear if user changed client manually
        }

        if (clientId) {
            this.cuentasService.findAll(clientId).subscribe(cuentas => {
                this.availableCuentas = cuentas;
            });
        } else {
            this.availableCuentas = [];
        }
    }

    isCuentaSelected(id: number): boolean {
        return this.selectedCuentaIds.has(id);
    }

    toggleCuenta(id: number, event: any): void {
        if (event.target.checked) {
            this.selectedCuentaIds.add(id);
        } else {
            this.selectedCuentaIds.delete(id);
        }
    }

    isFieldInvalid(field: string): boolean {
        const control = this.form.get(field);
        return !!(control && control.invalid && (control.dirty || control.touched));
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.loading = true;
        const dto = {
            ...this.form.value,
            cuenta_ids: Array.from(this.selectedCuentaIds),
            cliente_id: Number(this.form.value.cliente_id)
        };

        const request = this.isEditing && this.contactId
            ? this.contactsService.update(this.contactId, dto)
            : this.contactsService.create(dto);

        request.subscribe({
            next: () => {
                this.router.navigate(['/comercial/contactos']);
            },
            error: (err) => {
                console.error(err);
                this.loading = false;
                alert('Error al guardar el contacto');
            }
        });
    }
}
