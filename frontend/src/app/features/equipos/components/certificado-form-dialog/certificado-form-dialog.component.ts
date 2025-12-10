import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { TipoMantenimiento, EstadoMantenimiento, EquipoMantenimiento } from '../../services/equipos.service';
import { CustomCalendarHeaderComponent } from './custom-calendar-header.component';

export interface CertificadoDialogData {
    equipoId: number;
    mantenimiento?: EquipoMantenimiento;
    tipo?: TipoMantenimiento;
}

@Component({
    selector: 'app-certificado-form-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatIconModule,
        CustomCalendarHeaderComponent
    ],
    providers: [
        { provide: MAT_DATE_LOCALE, useValue: 'es-ES' }
    ],
    templateUrl: './certificado-form-dialog.component.html',
    styleUrls: ['./certificado-form-dialog.component.css']
})
export class CertificadoFormDialogComponent implements OnInit {
    form: FormGroup;
    loading = false;
    customHeader = CustomCalendarHeaderComponent;

    // Arrays para los selectores de fecha
    meses = [
        { value: 0, label: 'Enero' },
        { value: 1, label: 'Febrero' },
        { value: 2, label: 'Marzo' },
        { value: 3, label: 'Abril' },
        { value: 4, label: 'Mayo' },
        { value: 5, label: 'Junio' },
        { value: 6, label: 'Julio' },
        { value: 7, label: 'Agosto' },
        { value: 8, label: 'Septiembre' },
        { value: 9, label: 'Octubre' },
        { value: 10, label: 'Noviembre' },
        { value: 11, label: 'Diciembre' }
    ];

    anios: number[] = [];

    // Valores seleccionados para fecha programada
    mesProgramado: number | null = null;
    anioProgramado: number | null = null;

    // Valores seleccionados para fecha realizada
    mesRealizado: number | null = null;
    anioRealizado: number | null = null;

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<CertificadoFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: CertificadoDialogData
    ) {
        // Generar array de años (desde hace 5 años hasta dentro de 5 años)
        const currentYear = new Date().getFullYear();
        for (let i = currentYear - 5; i <= currentYear + 5; i++) {
            this.anios.push(i);
        }

        this.form = this.fb.group({
            titulo: ['', [Validators.required, Validators.maxLength(200)]],
            tipo: [data.tipo || TipoMantenimiento.PREVENTIVO, Validators.required],
            fechaProgramada: [null],
            fechaRealizada: [null],
            estado: [EstadoMantenimiento.PENDIENTE, Validators.required],
            descripcion: [''],
            observaciones: ['']
        });
    }

    ngOnInit(): void {
        if (this.data.mantenimiento) {
            this.form.patchValue({
                titulo: this.data.mantenimiento.titulo,
                tipo: this.data.mantenimiento.tipo,
                fechaProgramada: this.data.mantenimiento.fechaProgramada ? new Date(this.data.mantenimiento.fechaProgramada) : null,
                fechaRealizada: this.data.mantenimiento.fechaRealizada ? new Date(this.data.mantenimiento.fechaRealizada) : null,
                estado: this.data.mantenimiento.estado,
                descripcion: this.data.mantenimiento.descripcion,
                observaciones: this.data.mantenimiento.observaciones
            });

            // Inicializar selectores de mes y año si hay fechas
            if (this.data.mantenimiento.fechaProgramada) {
                const fechaProg = new Date(this.data.mantenimiento.fechaProgramada);
                this.mesProgramado = fechaProg.getMonth();
                this.anioProgramado = fechaProg.getFullYear();
            }
            if (this.data.mantenimiento.fechaRealizada) {
                const fechaReal = new Date(this.data.mantenimiento.fechaRealizada);
                this.mesRealizado = fechaReal.getMonth();
                this.anioRealizado = fechaReal.getFullYear();
            }
        }
    }

    onMesProgramadoChange(mes: number): void {
        this.mesProgramado = mes;
        this.updateFechaProgramada();
    }

    onAnioProgramadoChange(anio: number): void {
        this.anioProgramado = anio;
        this.updateFechaProgramada();
    }

    onMesRealizadoChange(mes: number): void {
        this.mesRealizado = mes;
        this.updateFechaRealizada();
    }

    onAnioRealizadoChange(anio: number): void {
        this.anioRealizado = anio;
        this.updateFechaRealizada();
    }

    private updateFechaProgramada(): void {
        if (this.mesProgramado !== null && this.anioProgramado !== null) {
            const fecha = new Date(this.anioProgramado, this.mesProgramado, 1);
            this.form.patchValue({ fechaProgramada: fecha });
        }
    }

    private updateFechaRealizada(): void {
        if (this.mesRealizado !== null && this.anioRealizado !== null) {
            const fecha = new Date(this.anioRealizado, this.mesRealizado, 1);
            this.form.patchValue({ fechaRealizada: fecha });
        }
    }

    cancel(): void {
        this.dialogRef.close();
    }

    save(): void {
        if (this.form.valid) {
            const formValue = { ...this.form.value };

            // Convert Date objects to ISO string format for backend
            if (formValue.fechaProgramada instanceof Date) {
                formValue.fechaProgramada = formValue.fechaProgramada.toISOString().split('T')[0];
            }
            if (formValue.fechaRealizada instanceof Date) {
                formValue.fechaRealizada = formValue.fechaRealizada.toISOString().split('T')[0];
            }

            this.dialogRef.close(formValue);
        }
    }
}
