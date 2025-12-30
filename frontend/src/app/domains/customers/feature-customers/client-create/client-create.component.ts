import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../auth/data-access/auth.service';
import { ClientFormComponent } from '../../ui-customers/client-form/client-form.component';
import { ClientsService, CreateClientRequest } from '../../data-access/clients.service';

import { SidebarComponent } from '@app/shared/ui-common/sidebar/sidebar.component';

@Component({
    selector: 'app-client-create',
    standalone: true,
    imports: [CommonModule, ClientFormComponent, RouterModule, MatIconModule, SidebarComponent],
    templateUrl: './client-create.component.html',
    styleUrls: ['./client-create.component.css']
})
export class ClientCreateComponent implements OnInit {
    loading = false;
    errorMsg = '';

    // Sidebar properties
    sidebarOpen = false;
    userName = '';
    userRole = '';

    constructor(
        private clientsService: ClientsService,
        private router: Router,
        private authService: AuthService
    ) { }

    ngOnInit() {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.email || 'Usuario';
            this.userRole = user.rol || 'Sin rol';
        }
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
        this.sidebarOpen = false;
    }

    onSave(data: CreateClientRequest) {
        this.loading = true;
        this.errorMsg = '';

        this.clientsService.createClient(data).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/admin/clientes']);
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
