import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { SidebarComercialComponent } from '@app/domains/cotizaciones/ui-cotizaciones/sidebar-comercial/sidebar-comercial.component';
import { CuentasService, Cuenta } from '@app/domains/customers/data-access/cuentas.service';

@Component({
    selector: 'app-cuenta-list',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        MatIconModule,
        MatButtonModule,
        MatInputModule
    ],
    templateUrl: './cuenta-list.component.html',
    styleUrls: ['./cuenta-list.component.css']
})
export class CuentaListComponent implements OnInit {
    cuentas: Cuenta[] = [];
    filteredCuentas: Cuenta[] = [];
    loading = false;
    searchTerm = '';
    sidebarOpen = false;

    constructor(
        private cuentasService: CuentasService,
        private router: Router,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.checkScreenSize();
        this.loadCuentas();
    }

    checkScreenSize() {
        if (window.innerWidth >= 1024) {
            this.sidebarOpen = true;
        }
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }

    loadCuentas() {
        this.loading = true;
        this.cuentasService.findAll().subscribe({
            next: (data) => {
                this.cuentas = data;
                this.filterCuentas();
                this.loading = false;
            },
            error: (err: any) => {
                console.error('Error loading accounts', err);
                this.loading = false;
            }
        });
    }

    onSearch() {
        this.filterCuentas();
    }

    filterCuentas() {
        if (!this.searchTerm) {
            this.filteredCuentas = this.cuentas;
            return;
        }
        const term = this.searchTerm.toLowerCase();
        this.filteredCuentas = this.cuentas.filter(c =>
            c.nombreProyecto.toLowerCase().includes(term) ||
            (c.cliente?.razonSocial || '').toLowerCase().includes(term) ||
            (c.direccionObra || '').toLowerCase().includes(term)
        );
    }

    createCuenta() {
        this.router.navigate(['/comercial/cuentas/nueva']);
    }

    editCuenta(id: number) {
        this.router.navigate(['/comercial/cuentas/editar', id]);
    }

    viewHistory(id: number) {
        // Placeholder for quote history
        alert('Historial de cotizaciones próximamente');
    }

    deleteCuenta(cuenta: Cuenta) {
        if (confirm(`¿Estás seguro de eliminar la cuenta ${cuenta.nombreProyecto}?`)) {
            this.cuentasService.delete(cuenta.id).subscribe(() => this.loadCuentas());
        }
    }

    getActiveCount(): number {
        if (!this.cuentas) return 0;
        return this.cuentas.filter(c => c.estadoComercial?.toLowerCase() === 'activo').length;
    }
}
