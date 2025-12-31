import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { ClientsService, Client } from '@app/domains/customers/data-access/clients.service';
import { RutFormatPipe } from '@app/shared/util-common/rut-format.pipe';

@Component({
    selector: 'app-comercial-client-list',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        MatIconModule,
        MatButtonModule,
        MatInputModule,
        MatTableModule,
        RutFormatPipe
    ],
    templateUrl: './comercial-client-list.component.html',
    styleUrls: ['./comercial-client-list.component.css']
})
export class ComercialClientListComponent implements OnInit {
    clients: Client[] = [];
    filteredClients: Client[] = [];
    searchTerm = '';
    loading = false;
    page = 1;
    limit = 10;
    total = 0;

    constructor(
        private clientsService: ClientsService,
        private router: Router,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.loadClients();
    }

    loadClients() {
        this.loading = true;
        this.clientsService.getClients(this.page, this.limit, this.searchTerm).subscribe({
            next: (res: any) => {
                this.clients = res.data;
                this.filteredClients = res.data;
                this.total = res.total;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                console.error(err);
                this.loading = false;
            }
        });
    }

    onSearch() {
        this.page = 1;
        this.loadClients();
    }

    viewTransactions(client: Client) {
        // Placeholder
        alert(`Ver historial de: ${client.nombreFantasia}`);
    }

    contactClient(client: Client) {
        const email = client.contactoEmail || client.email;
        if (email) {
            window.location.href = `mailto:${email}`;
        } else {
            alert('Sin email de contacto');
        }
    }
    getActiveCount(): number {
        if (!this.clients) return 0;
        // Simple filter based on status 'activo'
        return this.clients.filter(c => (c.estado || '').toLowerCase() === 'activo').length;
    }
}
