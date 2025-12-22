import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActividadCRM, ActividadesCrmService } from '../../services/actividades-crm.service';

@Component({
    selector: 'app-actividad-crm-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatDatepickerModule,
        MatButtonModule,
        MatIconModule
    ],
    template: `
        <h2 mat-dialog-title>
            <mat-icon>{{ getTipoIcon() }}</mat-icon>
            {{ data.actividad ? 'Editar' : 'Nueva' }} {{ getTipoLabel() }}
        </h2>

        <mat-dialog-content>
            <form [formGroup]="form" class="actividad-form">
                <mat-form-field appearance="outline">
                    <mat-label>Título</mat-label>
                    <input matInput formControlName="titulo" [placeholder]="getTituloPlaceholder()">
                    <mat-error *ngIf="form.get('titulo')?.hasError('required')">
                        El título es requerido
                    </mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline">
                    <mat-label>Descripción / Notas</mat-label>
                    <textarea matInput formControlName="descripcion" rows="3" 
                        placeholder="Detalles importantes..."></textarea>
                </mat-form-field>

                <div class="form-row">
                    <mat-form-field appearance="outline">
                        <mat-label>Fecha</mat-label>
                        <input matInput [matDatepicker]="picker" formControlName="fechaProgramada">
                        <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                        <mat-datepicker #picker></mat-datepicker>
                    </mat-form-field>

                    <mat-form-field appearance="outline">
                        <mat-label>Hora</mat-label>
                        <input matInput type="time" formControlName="hora">
                    </mat-form-field>
                </div>

                <!-- Campo Específico: Teléfono (Solo Llamadas) -->
                <mat-form-field appearance="outline" *ngIf="data.tipo === 'llamada'">
                    <mat-label>Número de Contacto</mat-label>
                    <input matInput formControlName="telefono" placeholder="+56 9 ...">
                    <mat-icon matPrefix>phone</mat-icon>
                </mat-form-field>

                <!-- Campo Específico: Ubicación (Visitas y Reuniones) -->
                <mat-form-field appearance="outline" *ngIf="data.tipo === 'visita_obra' || data.tipo === 'reunion'">
                    <mat-label>{{ data.tipo === 'reunion' ? 'Ubicación / Sala' : 'Dirección de Obra' }}</mat-label>
                    <input matInput formControlName="ubicacion" placeholder="Ej: Av. Principal 123">
                    <mat-icon matPrefix>location_on</mat-icon>
                </mat-form-field>

                <!-- Campo Específico: Link Reunión (Solo Reuniones) -->
                <mat-form-field appearance="outline" *ngIf="data.tipo === 'reunion'">
                    <mat-label>Link Reunión Virtual</mat-label>
                    <input matInput formControlName="linkReunion" placeholder="https://meet.google.com/...">
                    <mat-icon matPrefix>link</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline">
                    <mat-label>Prioridad</mat-label>
                    <mat-select formControlName="prioridad">
                        <mat-option value="baja">
                            <mat-icon class="priority-low">flag</mat-icon> Baja
                        </mat-option>
                        <mat-option value="media">
                            <mat-icon class="priority-medium">flag</mat-icon> Media
                        </mat-option>
                        <mat-option value="alta">
                            <mat-icon class="priority-high">flag</mat-icon> Alta
                        </mat-option>
                        <mat-option value="urgente">
                            <mat-icon class="priority-critical">flag</mat-icon> Urgente
                        </mat-option>
                    </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" *ngIf="data.tipo !== 'recordatorio'">
                    <mat-label>Duración (minutos)</mat-label>
                    <input matInput type="number" formControlName="duracionEstimada" placeholder="60">
                    <mat-icon matSuffix>timer</mat-icon>
                </mat-form-field>

                <div class="sync-options">
                    <h4>Sincronizar con:</h4>
                    <label>
                        <input type="checkbox" formControlName="sincronizarGoogle">
                        <mat-icon class="google-icon">event</mat-icon>
                        Google Calendar
                    </label>
                    <label>
                        <input type="checkbox" formControlName="sincronizarOutlook">
                        <mat-icon class="outlook-icon">calendar_month</mat-icon>
                        Outlook Calendar
                    </label>
                </div>
            </form>
        </mat-dialog-content>

        <mat-dialog-actions align="end">
            <button mat-button (click)="onCancel()">Cancelar</button>
            <button mat-raised-button color="primary" (click)="onSave()" [disabled]="!form.valid">
                <mat-icon>save</mat-icon>
                {{ data.actividad ? 'Actualizar' : 'Crear' }}
            </button>
        </mat-dialog-actions>
    `,
    styles: [`
        /* Variables */
        :host {
            --color-navy: #1A2B48;
            --color-orange: #FB6340;
            --color-gray-light: #f8fafc;
            --field-border: #e2e8f0;
        }

        /* Reset y Estructura Principal */
        h2[mat-dialog-title] {
            background-color: var(--color-navy);
            color: white;
            margin: -24px -24px 0 -24px; /* Pegado arriba */
            padding: 32px 24px 20px 24px;
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 1.35rem;
            font-weight: 500;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            flex-shrink: 0; /* El título nunca se achica ni scrollea */
        }

        h2 mat-icon {
            color: var(--color-orange);
            transform: scale(1.2);
        }

        /* --- FIX SCROLLBARS --- */
        /* 1. Matar el scroll del contenedor del diálogo (Barra gigante 1) */
        ::ng-deep .mat-mdc-dialog-container {
            overflow: hidden !important; 
        }
        
        /* 2. Matar el scroll de la superficie del diálogo (Barra gigante 2) */
        ::ng-deep .mat-mdc-dialog-surface {
            overflow: hidden !important;
            display: flex;
            flex-direction: column;
        }

        /* 3. El contenido es el ÚNICO que debe scrollear (Barra interna correcta) */
        mat-dialog-content {
            padding: 24px !important;
            margin: 0 !important;
            max-height: 60vh; /* Altura segura para pantallas de laptop */
            overflow-y: auto !important; /* Scroll suave */
            overflow-x: hidden;
            flex: 1; /* Ocupar espacio disponible */
            
            /* Estilo Scrollbar Webkit (Chrome/Edge) para que se vea sutil */
            scrollbar-width: thin;
            scrollbar-color: #cbd5e1 transparent;
        }
        
        mat-dialog-content::-webkit-scrollbar {
            width: 8px;
        }
        mat-dialog-content::-webkit-scrollbar-thumb {
            background-color: #cbd5e1;
            border-radius: 4px;
        }
        /* ----------------------- */

        /* Formulario y Campos */
        .actividad-form {
            display: flex;
            flex-direction: column;
            gap: 18px; /* Espacio vertical uniforme entre campos */
            padding-top: 10px;
        }

        /* Fila de Fecha/Hora */
        .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr; /* 50% 50% para mejor balance */
            gap: 20px;
        }

        /* Estilizado de Inputs (Fix Visual) */
        mat-form-field {
            width: 100%;
        }

        /* Arreglar alineación de iconos prefix */
        ::ng-deep .mat-mdc-form-field-icon-prefix {
            padding-right: 8px; /* Separar icono del texto */
            color: var(--color-navy);
            opacity: 0.7;
            align-self: center;
        }

        ::ng-deep .mat-mdc-form-field-flex {
            align-items: center !important;
        }

        /* Checkboxes de Sync (Estilo Tarjeta) */
        .sync-options {
            background-color: #f1f5f9;
            padding: 20px;
            border-radius: 12px;
            margin-top: 10px;
            border: 1px solid #cbd5e1;
        }

        .sync-options h4 {
            margin: 0 0 15px 0;
            color: var(--color-navy);
            font-size: 0.9rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-weight: 700;
        }

        .checkbox-group {
            display: flex;
            gap: 12px;
            flex-wrap: wrap;
        }

        .sync-options label {
            flex: 1;
            min-width: 140px;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 16px;
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            user-select: none;
        }

        .sync-options label:hover {
            border-color: var(--color-orange);
            transform: translateY(-1px);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .sync-options input[type="checkbox"] {
            width: 18px;
            height: 18px;
            cursor: pointer;
            accent-color: var(--color-orange);
        }

        .google-icon { color: #DB4437; }
        .outlook-icon { color: #0078D4; }

        /* Iconos de Prioridad */
        .priority-item { display: flex; align-items: center; gap: 8px; }
        .priority-baja { color: #64748b; }
        .priority-media { color: #3b82f6; }
        .priority-alta { color: #f59e0b; }
        .priority-urgente { color: #ef4444; font-weight: bold; }

        /* Botones (Footer) */
        mat-dialog-actions {
            margin: 0 -24px -24px -24px;
            padding: 16px 24px;
            background-color: #f8fafc;
            border-top: 1px solid #e2e8f0;
            justify-content: flex-end;
            gap: 12px;
        }

        button[mat-raised-button] {
            background-color: var(--color-navy) !important;
            color: white !important;
            padding: 8px 24px;
            border-radius: 6px;
            font-weight: 500;
            letter-spacing: 0.3px;
        }
        
        button[mat-button] {
            color: #64748b;
        }
    `]
})
export class ActividadCrmDialogComponent implements OnInit {
    form: FormGroup;

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<ActividadCrmDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { tipo: ActividadCRM['tipo'], actividad?: ActividadCRM },
        private actividadesService: ActividadesCrmService
    ) {
        this.form = this.fb.group({
            titulo: ['', Validators.required],
            descripcion: [''],
            fechaProgramada: [new Date(), Validators.required],
            hora: ['09:00'],
            prioridad: ['media', Validators.required],
            ubicacion: [''],
            duracionEstimada: [60],
            telefono: [''],      // Nuevo Campo
            linkReunion: [''],   // Nuevo Campo
            sincronizarGoogle: [false],
            sincronizarOutlook: [false]
        });
    }

    ngOnInit(): void {
        // Inicializar hora actual por defecto + 1 hora
        const now = new Date();
        now.setHours(now.getHours() + 1);
        const horaStr = `${now.getHours().toString().padStart(2, '0')}:00`;
        this.form.patchValue({ hora: horaStr });

        if (this.data.actividad) {
            const actividad = this.data.actividad;
            const fecha = new Date(actividad.fechaProgramada);
            const hora = `${fecha.getHours().toString().padStart(2, '0')}:${fecha.getMinutes().toString().padStart(2, '0')}`;

            this.form.patchValue({
                titulo: actividad.titulo,
                descripcion: actividad.descripcion,
                fechaProgramada: fecha,
                hora: hora,
                prioridad: actividad.prioridad,
                ubicacion: actividad.ubicacion,
                duracionEstimada: actividad.duracionEstimada,
                sincronizarGoogle: !!actividad.googleCalendarEventId,
                sincronizarOutlook: !!actividad.outlookEventId
                // TODO: Mapear telefono y link si se agregaran al backend en el futuro
            });
        }
    }

    getTipoLabel(): string {
        const labels: { [key: string]: string } = {
            'visita_obra': 'Visita a Obra',
            'llamada': 'Llamada Telefónica',
            'reunion': 'Reunión',
            'recordatorio': 'Recordatorio',
            'email': 'Correo Electrónico',
            'propuesta': 'Enviar Propuesta'
        };
        return labels[this.data.tipo] || 'Actividad';
    }

    getTipoIcon(): string {
        const icons: { [key: string]: string } = {
            'visita_obra': 'location_on',
            'llamada': 'phone',
            'reunion': 'groups',
            'recordatorio': 'notifications_active',
            'email': 'email',
            'propuesta': 'description'
        };
        return icons[this.data.tipo] || 'event';
    }

    getTituloPlaceholder(): string {
        const placeholders: { [key: string]: string } = {
            'visita_obra': 'Ej: Visita técnica Obra Las Condes',
            'llamada': 'Ej: Llamar a Juan Pérez - Confirmar grúa',
            'reunion': 'Ej: Reunión coordinación montaje',
            'recordatorio': 'Ej: Revisar contrato pendiente',
            'email': 'Ej: Enviar cotización actualizada',
            'propuesta': 'Ej: Preparar propuesta técnica'
        };
        return placeholders[this.data.tipo] || 'Título de la actividad';
    }

    onSave(): void {
        if (this.form.valid) {
            const formValue = this.form.value;

            // Combinar fecha y hora
            const fecha = new Date(formValue.fechaProgramada);
            const [horas, minutos] = formValue.hora.split(':');
            fecha.setHours(parseInt(horas), parseInt(minutos));

            // Construir descripción enriquecida con los campos nuevos (temporalmente, hasta que el backend los soporte nativamente)
            let descripcionFinal = formValue.descripcion || '';

            if (this.data.tipo === 'llamada' && formValue.telefono) {
                descripcionFinal = `📞 Tel: ${formValue.telefono}\n\n${descripcionFinal}`;
            }
            if (this.data.tipo === 'reunion' && formValue.linkReunion) {
                descripcionFinal = `🔗 Link: ${formValue.linkReunion}\n\n${descripcionFinal}`;
            }

            const actividad: Partial<ActividadCRM> = {
                tipo: this.data.tipo,
                titulo: formValue.titulo,
                descripcion: descripcionFinal.trim(),
                fechaProgramada: fecha,
                prioridad: formValue.prioridad,
                ubicacion: formValue.ubicacion,
                duracionEstimada: formValue.duracionEstimada,
                estado: 'pendiente'
            };

            const sincronizacion = {
                google: formValue.sincronizarGoogle,
                outlook: formValue.sincronizarOutlook
            };

            this.dialogRef.close({ actividad, sincronizacion });
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
