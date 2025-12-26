import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { EquiposService, Equipo, TipoEquipo, EstadoEquipo, CreateEquipoRequest, NivelTrabajo } from '../../data-access/equipos.service';
import { AuthService } from '../../../auth/data-access/auth.service';

import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';

@Component({
    selector: 'app-equipo-form',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, MatIconModule, SidebarComponent],
    templateUrl: './equipo-form.component.html',
    styleUrls: ['./equipo-form.component.css']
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
