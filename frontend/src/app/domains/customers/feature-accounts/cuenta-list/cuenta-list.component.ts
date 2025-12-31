/**
 * ===============================================================================
 * 📄 Archivo: cuenta-list.component.ts
 * 📍 Ubicación: frontend/src/app/domains/customers/feature-accounts/cuenta-list/cuenta-list.component.ts
 * 🧩 Componente: CuentaListComponent
 *
 * 📝 Descripción:
 * Este componente es responsable de mostrar el listado ("List View") de Cuentas (Proyectos)
 * asociadas a clientes.
 * Proporciona funcionalidades para:
 * 1. Listar cuentas desde el backend.
 * 2. Filtrar en tiempo real (búsqueda local) por nombre, cliente o dirección.
 * 3. Navegar a creación/edición de cuentas.
 * 4. Calcular métricas simples en el frontend (ej. total activos).
 *
 * 🌐 Interacción:
 * Interactúa principalmente con `CuentasService` para la data y `Router` para navegación.
 * ===============================================================================
 */

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';
import { CuentasService, Cuenta } from '@app/domains/customers/data-access/cuentas.service';

@Component({
    selector: 'app-cuenta-list',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        MatIconModule,    // Iconos Material Design
        MatButtonModule,  // Botones Material
        MatInputModule    // Inputs estilizados
    ],
    templateUrl: './cuenta-list.component.html',
    styleUrls: ['./cuenta-list.component.css']
})
export class CuentaListComponent implements OnInit {
    // Almacena la lista completa de cuentas traída del backend
    cuentas: Cuenta[] = [];

    // Almacena la lista filtrada que se renderiza actualmente en la tabla
    filteredCuentas: Cuenta[] = [];

    // Estado de carga para mostrar spinners/esqueletos
    loading = false;

    // Modelo enlazado al input de búsqueda (two-way binding)
    searchTerm = '';

    constructor(
        private cuentasService: CuentasService, // Servicio de datos
        private router: Router,                 // Servicio de navegación
        private cdr: ChangeDetectorRef          // Detección de cambios (opcional si se usa OnPush)
    ) { }

    /**
     * 🟢 Ciclo de Vida: ngOnInit
     * Se ejecuta al inicializar el componente. Dispara la carga inicial de datos.
     */
    ngOnInit() {
        this.loadCuentas();
    }

    /**
     * 📡 Carga de Datos
     * Obtiene el listado completo de cuentas desde el API.
     * Gestiona el flag 'loading' para mejorar la UX.
     */
    loadCuentas() {
        this.loading = true; // Iniciar spinner

        // Suscripción al observable del servicio
        this.cuentasService.findAll().subscribe({
            next: (data) => {
                this.cuentas = data;      // Guardar raw data
                this.filterCuentas();     // Inicializar lista filtrada
                this.loading = false;     // Apagar spinner
            },
            error: (err: any) => {
                console.error('Error loading accounts', err);
                this.loading = false;     // Apagar spinner incluso en error
            }
        });
    }

    /**
     * 🔍 Handler de Búsqueda
     * Se llama cada vez que el usuario escribe en el input de búsqueda.
     */
    onSearch() {
        this.filterCuentas();
    }

    /**
     * 🧠 Lógica de Filtrado
     * Realiza un filtrado local (en memoria) sobre la lista de cuentas.
     * Es case-insensitive (ignora mayúsculas/minúsculas).
     * 
     * Criterios de coincidencia (OR):
     * 1. Nombre del proyecto.
     * 2. Razón social del cliente asociado.
     * 3. Dirección de la obra.
     */
    filterCuentas() {
        // Si no hay término, mostrar todo
        if (!this.searchTerm) {
            this.filteredCuentas = this.cuentas;
            return;
        }

        const term = this.searchTerm.toLowerCase();

        this.filteredCuentas = this.cuentas.filter(c =>
            // Chequeo seguro safe navigation (?.) y fallback a string vacío para evitar errores con nulls
            c.nombreProyecto.toLowerCase().includes(term) ||
            (c.cliente?.razonSocial || '').toLowerCase().includes(term) ||
            (c.direccionObra || '').toLowerCase().includes(term)
        );
    }

    /**
     * Navegación a la pantalla de creación.
     */
    createCuenta() {
        this.router.navigate(['/comercial/cuentas/nueva']);
    }

    /**
     * Navegación a edición pasando el ID en la URL.
     * @param {number} id - ID de la cuenta a editar.
     */
    editCuenta(id: number) {
        this.router.navigate(['/comercial/cuentas/editar', id]);
    }

    /**
     * Placeholder para ver el historial.
     * @param {number} id - ID de la cuenta.
     */
    viewHistory(id: number) {
        // TODO: Implementar modal o navegación al historial real
        alert('Historial de cotizaciones próximamente');
    }

    /**
     * 🗑️ Eliminar cuenta
     * Muestra confirmación nativa y llama al servicio si se acepta.
     * Recarga la lista tras una eliminación exitosa.
     * 
     * @param {Cuenta} cuenta - Objeto cuenta a eliminar.
     */
    deleteCuenta(cuenta: Cuenta) {
        // Confirmación simple
        if (confirm(`¿Estás seguro de eliminar la cuenta ${cuenta.nombreProyecto}?`)) {
            // Llamada DELETE al API
            this.cuentasService.delete(cuenta.id).subscribe(() => this.loadCuentas());
        }
    }

    /**
     * 📊 Métrica: Conteo de activos
     * Calcula dinámicamente cuántas cuentas tienen estado 'activo'.
     * Usado en badges o contadores de la UI.
     * 
     * @returns {number} Cantidad de cuentas activas.
     */
    getActiveCount(): number {
        if (!this.cuentas) return 0; // Guard clause
        return this.cuentas.filter(c => c.estadoComercial?.toLowerCase() === 'activo').length;
    }
}
