import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ClientFormComponent } from '../../components/client-form/client-form.component';
import { ClientsService, CreateClientRequest } from '../../services/clients.service';

@Component({
    selector: 'app-client-create',
    standalone: true,
    imports: [CommonModule, ClientFormComponent],
    template: `
    <div class="page-container">
        <header class="page-header">
            <h1>➕ Nuevo Cliente</h1>
            <p>Registra un nuevo cliente en el sistema</p>
        </header>

        <div *ngIf="errorMsg" class="alert-error">
            {{ errorMsg }}
        </div>

        <app-client-form 
            [loading]="loading" 
            (save)="onSave($event)">
        </app-client-form>
    </div>
    `,
    styles: [`
        .page-container { padding: 2rem; max-width: 1000px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; text-align: center; }
        .page-header h1 { color: var(--text-primary); margin-bottom: 0.5rem; }
        .page-header p { color: var(--text-secondary); }
        .alert-error { background: #fee2e2; color: #991b1b; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid #fecaca; }
    `]
})
export class ClientCreateComponent {
    loading = false;
    errorMsg = '';

    constructor(
        private clientsService: ClientsService,
        private router: Router
    ) { }

    onSave(data: CreateClientRequest) {
        this.loading = true;
        this.errorMsg = '';

        this.clientsService.createClient(data).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/clientes']);
            },
            error: (err) => {
                this.loading = false;
                if (err.status === 409) {
                    this.errorMsg = 'Ya existe un cliente con este RUT.';
                } else {
                    this.errorMsg = 'Error al crear el cliente. Verifique los datos.';
                }
            }
        });
    }
}
