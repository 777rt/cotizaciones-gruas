import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { CuentasService, Cuenta } from '@app/domains/customers/data-access/cuentas.service';
import { ClientsService, Client } from '@app/domains/customers/data-access/clients.service';
import { SidebarComercialComponent } from '@app/domains/cotizaciones/ui-cotizaciones/sidebar-comercial/sidebar-comercial.component';

@Component({
    selector: 'app-cuenta-detail',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatInputModule,
        MatSelectModule,
        MatCardModule
    ],
    templateUrl: './cuenta-detail.component.html',
    styleUrls: ['./cuenta-detail.component.css']
})
export class CuentaDetailComponent implements OnInit {
    cuentaForm: FormGroup;
    clients: Client[] = [];
    isLoading = false;
    isEditing = false;
    cuentaId: number | null = null;
    sidebarOpen = false;

    // Estados comerciales
    estados = [
        { value: 'en_cotizacion', label: 'En Cotización' },
        { value: 'activo', label: 'Activo' },
        { value: 'finalizado', label: 'Finalizado' },
        { value: 'en_mora', label: 'En Mora' }
    ];

    constructor(
        private fb: FormBuilder,
        private cuentasService: CuentasService,
        private clientsService: ClientsService,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.cuentaForm = this.fb.group({
            // Datos Generales
            cliente_id: ['', Validators.required],
            nombreProyecto: ['', [Validators.required, Validators.maxLength(200)]],
            estadoComercial: ['en_cotizacion', Validators.required],

            // Ubicación y Contactos
            direccionObra: ['', Validators.required],
            latitud: [null],
            longitud: [null],
            contactoAdminNombre: [''],
            contactoAdminTelefono: [''],
            contactoJefeNombre: [''],
            contactoJefeTelefono: [''],

            // Variables Técnicas
            resistenciaTerreno: [null], // ton/m2
            potenciaElectrica: [null], // kVA
            obstaculos: [''],
            velocidadViento: [''],

            // Config Machine
            alturaGancho: [null],
            longitudPluma: [null],
            cargaPunta: [null],
            cargaMaxima: [null]
        });
    }

    ngOnInit() {
        this.checkScreenSize();
        this.loadClients();
        this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) {
                this.isEditing = true;
                this.cuentaId = +id;
                this.loadCuenta(this.cuentaId);
            }
        });
    }

    checkScreenSize() {
        if (window.innerWidth >= 1024) {
            this.sidebarOpen = true;
        }
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    loadClients() {
        this.clientsService.getClients(1, 1000).subscribe((res: any) => {
            this.clients = res.data;
        });
    }

    loadCuenta(id: number) {
        this.isLoading = true;
        this.cuentasService.findOne(id).subscribe({
            next: (cuenta) => {
                this.cuentaForm.patchValue(cuenta);
                this.isLoading = false;
            },
            error: (err: any) => {
                console.error('Error loading cuenta', err);
                this.isLoading = false;
            }
        });
    }

    onSubmit() {
        if (this.cuentaForm.invalid) {
            this.cuentaForm.markAllAsTouched();
            return;
        }

        this.isLoading = true;
        const formValue = this.cuentaForm.value;

        if (this.isEditing && this.cuentaId) {
            this.cuentasService.update(this.cuentaId, formValue).subscribe({
                next: () => {
                    this.isLoading = false;
                    this.router.navigate(['/comercial/cuentas']);
                },
                error: (err: any) => {
                    console.error('Error updating cuenta', err);
                    this.isLoading = false;
                }
            });
        } else {
            this.cuentasService.create(formValue).subscribe({
                next: () => {
                    this.isLoading = false;
                    this.router.navigate(['/comercial/cuentas']);
                },
                error: (err: any) => {
                    console.error('Error creating cuenta', err);
                    this.isLoading = false;
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/comercial/cuentas']);
    }
}
