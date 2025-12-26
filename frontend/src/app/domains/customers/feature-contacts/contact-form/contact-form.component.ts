import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ContactsService, ContactRole } from '../../data-access/contacts.service';
import { ClientsService } from '../../data-access/clients.service';
import { CuentasService, Cuenta } from '../../data-access/cuentas.service';

@Component({
    selector: 'app-contact-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule, MatIconModule],
    templateUrl: './contact-form.component.html',
    styleUrls: ['./contact-form.component.css']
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
