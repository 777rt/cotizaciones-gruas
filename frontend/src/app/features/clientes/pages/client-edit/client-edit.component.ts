import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientFormComponent } from '../../components/client-form/client-form.component';
import { ClientsService, CreateClientRequest } from '../../services/clients.service';

@Component({
    selector: 'app-client-edit',
    standalone: true,
    imports: [CommonModule, ClientFormComponent],
    template: `
    <div class="page-container">
        <header class="page-header">
            <h1>✏️ Editar Cliente</h1>
            <p>Modifica la información del cliente</p>
        </header>

        <div *ngIf="errorMsg" class="alert-error">
            {{ errorMsg }}
        </div>

        <div *ngIf="loadingData" class="loading-state">
            <div class="spinner"></div>
            <p>Cargando datos...</p>
        </div>

        <app-client-form 
            *ngIf="clientData"
            [initialData]="clientData"
            [isEdit]="true"
            [loading]="saving" 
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
        .loading-state { text-align: center; padding: 3rem; color: var(--text-secondary); }
    `]
})
export class ClientEditComponent implements OnInit {
    clientData: any = null;
    clientId: number = 0;
    loadingData = true;
    saving = false;
    errorMsg = '';

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private clientsService: ClientsService
    ) { }

    ngOnInit() {
        this.clientId = Number(this.route.snapshot.paramMap.get('id'));
        if (this.clientId) {
            this.loadClient();
        }
    }

    loadClient() {
        this.clientsService.getClient(this.clientId).subscribe({
            next: (data) => {
                this.clientData = data;
                this.loadingData = false;
            },
            error: (err) => {
                this.errorMsg = 'Error al cargar el cliente o no tienes permisos.';
                this.loadingData = false;
                setTimeout(() => this.router.navigate(['/clientes']), 2000);
            }
        });
    }

    onSave(data: CreateClientRequest) {
        this.saving = true;
        this.errorMsg = '';

        this.clientsService.updateClient(this.clientId, data).subscribe({
            next: () => {
                this.saving = false;
                this.router.navigate(['/clientes']);
            },
            error: (err) => {
                this.saving = false;
                if (err.status === 403) {
                    this.errorMsg = 'No tienes permisos para editar este cliente (solo el creador o admin puede).';
                } else {
                    this.errorMsg = 'Error al actualizar el cliente.';
                }
            }
        });
    }
}
