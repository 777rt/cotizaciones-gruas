import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CreateClientRequest } from '../../data-access/clients.service';
import { REGIONES_CHILE, Region, Ciudad, Comuna } from '../../../../shared/data/chile-locations.data';

// Stub removed


@Component({
    selector: 'app-client-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './client-form.component.html',
    styleUrls: ['./client-form.component.css']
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
