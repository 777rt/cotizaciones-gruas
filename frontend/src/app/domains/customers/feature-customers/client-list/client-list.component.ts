import { Component, OnInit, ChangeDetectorRef, HostListener, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ClientsService, Client } from '@app/domains/customers/data-access/clients.service';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSortModule } from '@angular/material/sort';
import { RutFormatPipe } from '@app/shared/util-common/rut-format.pipe';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { SidebarComponent } from '@app/shared/ui-common/sidebar/sidebar.component';

@Component({
    selector: 'app-client-list',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        RutFormatPipe,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatSortModule,
        MatPaginatorModule,
        MatMenuModule,
        SidebarComponent
    ],
    templateUrl: './client-list.component.html',
    styleUrls: ['./client-list.component.css']
})
export class ClientListComponent implements OnInit {
    clients: Client[] = [];
    total = 0;
    page = 1;
    limit = 10;
    searchTerm = '';
    loading = false;
    canEdit = false;
    canDelete = false;
    sidebarOpen = false;
    userName = '';
    userRole = '';
    // activeMenuId removed

    constructor(
        private clientsService: ClientsService,
        private authService: AuthService,
        private cdr: ChangeDetectorRef,
        private router: Router,
        private elementRef: ElementRef,
        private renderer: Renderer2
    ) { }

    ngOnInit() {
        this.checkScreenSize();
        this.loadClients();
        const user = this.authService.currentUserValue;
        this.canEdit = ['administrador', 'comercial'].includes(user?.rol || '');
        this.canDelete = ['administrador', 'comercial'].includes(user?.rol || '');
        this.userName = user?.nombreUsuario || 'Usuario';
        this.userRole = user?.rol || '';
    }

    checkScreenSize() {
        if (window.innerWidth >= 1024) {
            this.sidebarOpen = true;
        }
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
        this.sidebarOpen = false;
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    loadClients() {
        this.loading = true;
        this.cdr.markForCheck();
        this.clientsService.getClients(this.page, this.limit, this.searchTerm)
            .subscribe({
                next: (res: any) => {
                    this.clients = res.data;
                    this.total = res.total;
                    this.loading = false;
                    this.cdr.detectChanges();
                },
                error: (err: any) => {
                    console.error('Error loading clients', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                }
            });
    }

    onSearch() {
        this.page = 1;
        this.loadClients();
    }

    changePage(newPage: number) {
        this.page = newPage;
        this.loadClients();
    }

    deactivateClient(client: Client) {
        if (confirm(`¿Estás seguro de DESACTIVAR al cliente ${client.nombreFantasia}?`)) {
            this.loading = true;
            this.cdr.markForCheck();
            this.clientsService.updateStatus(client.id, 'inactivo').subscribe({
                next: () => {
                    this.loadClients();
                },
                error: (err) => {
                    console.error('Error deactivating client', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                    alert('Error al desactivar el cliente');
                }
            });
        }
    }

    activateClient(client: Client) {
        if (confirm(`¿Estás seguro de ACTIVAR al cliente ${client.nombreFantasia}?`)) {
            this.loading = true;
            this.cdr.markForCheck();
            this.clientsService.updateStatus(client.id, 'activo').subscribe({
                next: () => {
                    this.loadClients();
                },
                error: (err) => {
                    console.error('Error activating client', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                    alert('Error al activar el cliente');
                }
            });
        }
    }

    deleteClient(client: Client) {
        const msg = `¿Estás seguro de ELIMINAR PERMANENTEMENTE al cliente ${client.nombreFantasia}?\n\nEsta acción NO se puede deshacer.`;
        if (confirm(msg)) {
            this.loading = true;
            this.cdr.markForCheck();
            this.clientsService.deleteClient(client.id).subscribe({
                next: () => {
                    this.loadClients();
                },
                error: (err) => {
                    console.error('Error deleting client', err);
                    this.loading = false;
                    this.cdr.detectChanges();
                    alert('Error al eliminar el cliente. Verifica que no tenga cotizaciones asociadas.');
                }
            });
        }
    }



    viewProfile(client: Client) {
        this.router.navigate(['/admin/clientes/editar', client.id]);
    }

    contactClient(client: Client) {
        const email = client.contactoEmail || client.email;
        if (email) {
            const subject = encodeURIComponent(`Contacto - ${client.nombreFantasia} `);
            const body = encodeURIComponent(`Estimado / a ${client.contactoNombre || 'Cliente'}, \n\n`);
            window.location.href = `mailto:${email}?subject = ${subject}& body=${body} `;
        } else {
            alert('Este cliente no tiene un email registrado.');
        }
    }

    viewTransactions(client: Client) {
        // TODO: Implementar navegación a transacciones/cotizaciones del cliente
        alert(`Función "Ver Transacciones" para ${client.nombreFantasia} estará disponible próximamente.`);
    }

    toggleAccountStatus(client: Client) {
        if (client.estado === 'activo') {
            this.deactivateClient(client);
        } else {
            this.activateClient(client);
        }
    }

    exportClientInfo(client: Client) {

        // Prepare client data for export
        const exportData = {
            informacionBasica: {
                rut: client.rut,
                nombreFantasia: client.nombreFantasia,
                razonSocial: client.razonSocial,
                giro: client.giro || 'N/A',
                estado: client.estado
            },
            contacto: {
                email: client.email || 'N/A',
                telefono: client.telefono || 'N/A',
                nombreContacto: client.contactoNombre || 'N/A',
                emailContacto: client.contactoEmail || 'N/A',
                telefonoContacto: client.contactoTelefono || 'N/A'
            },
            ubicacion: {
                direccion: client.direccion || 'N/A',
                comuna: client.comuna || 'N/A',
                ciudad: client.ciudad || 'N/A',
                region: client.region || 'N/A'
            },
            auditoria: {
                creadoPor: client.creadoPor ? `${client.creadoPor.nombre} ${client.creadoPor.apellido} ` : 'N/A',
                fechaCreacion: client.createdAt,
                ultimaActualizacion: client.updatedAt
            },
            exportadoEl: new Date().toISOString(),
            exportadoPor: this.userName
        };

        // Create and download JSON file
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = window.URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `cliente_${client.rut}_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        window.URL.revokeObjectURL(url);

        alert(`Información de ${client.nombreFantasia} exportada exitosamente.`);
    }

    get totalPages(): number {
        const perPage = this.limit > 0 ? this.limit : 1;
        return Math.ceil(this.total / perPage);
    }

    getActiveCount(): number {
        return this.clients.filter(c => c.estado === 'activo').length;
    }

    getInactiveCount(): number {
        return this.clients.filter(c => c.estado === 'inactivo' || c.estado === 'bloqueado').length;
    }
}
