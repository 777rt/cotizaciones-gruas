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
import { ActividadCRM, ActividadesCrmService } from '../../data-access/actividades-crm.service';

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
    templateUrl: './actividad-crm-dialog.component.html',
    styleUrls: ['./actividad-crm-dialog.component.scss']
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
