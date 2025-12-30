import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { ClientFormComponent } from '@app/domains/customers/ui-customers/client-form/client-form.component';
import { ClientsService, CreateClientRequest } from '@app/domains/customers/data-access/clients.service';

import { SidebarComponent } from '@app/shared/ui-common/sidebar/sidebar.component';

@Component({
    selector: 'app-client-edit',
    standalone: true,
    imports: [CommonModule, ClientFormComponent, RouterModule, MatIconModule, SidebarComponent],
    templateUrl: './client-edit.component.html',
    styleUrls: ['./client-edit.component.css']
})
export class ClientEditComponent implements OnInit {
    clientData: any = null;
    clientId: number = 0;
    loadingData = true;
    saving = false;
    errorMsg = '';

    // Sidebar properties
    sidebarOpen = false;
    userName = '';
    userRole = '';

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private clientsService: ClientsService,
        private authService: AuthService
    ) { }

    ngOnInit() {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.email || 'Usuario';
            this.userRole = user.rol || 'Sin rol';
        }

        this.clientId = Number(this.route.snapshot.paramMap.get('id'));
        if (this.clientId) {
            this.loadClient();
        }
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
    }

    loadClient() {
        this.clientsService.getClient(this.clientId).subscribe({
            next: (data: any) => {
                this.clientData = data;
                this.loadingData = false;
            },
            error: (err: any) => {
                this.errorMsg = 'Error al cargar el cliente o no tienes permisos.';
                this.loadingData = false;
                setTimeout(() => this.router.navigate(['/admin/clientes']), 2000);
            }
        });
    }

    onSave(data: CreateClientRequest) {
        this.saving = true;
        this.errorMsg = '';

        this.clientsService.updateClient(this.clientId, data).subscribe({
            next: () => {
                this.saving = false;
                this.router.navigate(['/admin/clientes']);
            },
            error: (err: any) => {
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
