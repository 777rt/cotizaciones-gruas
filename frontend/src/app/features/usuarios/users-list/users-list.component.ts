import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { UsersService, User } from '../services/users.service';
import { RutFormatPipe } from '../../../shared/pipes/rut-format.pipe';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
    selector: 'app-users-list',
    standalone: true,
    imports: [CommonModule, RouterModule, RutFormatPipe, MatIconModule],
    templateUrl: './users-list.component.html',
    styleUrls: ['./users-list.component.css']
})
export class UsersListComponent implements OnInit {
    users: User[] = [];
    filteredUsers: User[] = [];
    paginatedUsers: User[] = [];
    loading = false;
    sidebarOpen = false;
    userName = '';
    userRole = '';

    // Filters
    searchTerm = '';
    selectedRole = 'all';
    selectedStatus = 'all';
    dateRangeStart: string = '';
    dateRangeEnd: string = '';

    // Pagination
    currentPage = 1;
    itemsPerPage = 10;
    totalItems = 0;
    totalPages = 0;
    pagesArray: number[] = [];

    // Stats
    stats = {
        total: 0,
        active: 0,
        inactive: 0,
        admins: 0
    };

    // Toast
    toast = { show: false, message: '', type: 'success' };

    roles = [
        { value: 'all', label: 'Todos los Roles' },
        { value: 'administrador', label: 'Administrador' },
        { value: 'comercial', label: 'Comercial' },
        { value: 'oficina_tecnica', label: 'Oficina Técnica' },
        { value: 'finanzas_contabilidad', label: 'Finanzas y Contabilidad' },
        { value: 'logistica', label: 'Logística' },
        { value: 'prevencion_riesgos', label: 'Prevención de Riesgos' },
        { value: 'operadores_terreno', label: 'Operadores de Terreno' },
        { value: 'facturacion', label: 'Facturación' }
    ];

    areas = [
        { value: 'all', label: 'Todas las Áreas' },
        { value: 'Ventas', label: 'Ventas' },
        { value: 'Operaciones', label: 'Operaciones' },
        { value: 'Administración', label: 'Administración' },
        { value: 'Taller', label: 'Taller' }
    ];

    constructor(
        private usersService: UsersService,
        private router: Router,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.loadUsers();
        const user = this.authService.currentUserValue;
        this.userName = user?.nombre_usuario || 'Usuario';
        this.userRole = user?.rol || '';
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

    loadUsers(): void {
        this.loading = true;
        this.usersService.getAll().subscribe({
            next: (users) => {
                this.users = users;
                this.calculateStats();
                this.applyFilters();
                this.loading = false;
            },
            error: (error) => {
                console.error('Error loading users:', error);
                this.showToast('Error al cargar usuarios', 'error');
                this.loading = false;
            }
        });
    }

    calculateStats(): void {
        this.stats.total = this.users.length;
        this.stats.active = this.users.filter(u => u.estado === 'activo').length;
        this.stats.inactive = this.users.filter(u => u.estado === 'inactivo').length;
        this.stats.admins = this.users.filter(u => u.rol === 'administrador').length;
    }

    applyFilters(): void {
        let tempUsers = this.users;

        // Search
        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            tempUsers = tempUsers.filter(user =>
                user.nombre.toLowerCase().includes(term) ||
                user.apellido.toLowerCase().includes(term) ||
                user.email.toLowerCase().includes(term) ||
                user.nombre_usuario.toLowerCase().includes(term) ||
                (user.rut && user.rut.toLowerCase().includes(term))
            );
        }

        // Role Filter
        if (this.selectedRole !== 'all') {
            tempUsers = tempUsers.filter(user => user.rol === this.selectedRole);
        }



        // Status Filter
        if (this.selectedStatus !== 'all') {
            tempUsers = tempUsers.filter(user => user.estado === this.selectedStatus);
        }

        // Date Range Filter
        if (this.dateRangeStart) {
            const start = new Date(this.dateRangeStart).getTime();
            tempUsers = tempUsers.filter(user => new Date(user.creadoEn).getTime() >= start);
        }
        if (this.dateRangeEnd) {
            const end = new Date(this.dateRangeEnd).getTime();
            // Add one day to include the end date fully
            const endDate = new Date(end + 86400000).getTime();
            tempUsers = tempUsers.filter(user => new Date(user.creadoEn).getTime() <= endDate);
        }

        this.filteredUsers = tempUsers;
        this.totalItems = this.filteredUsers.length;
        this.currentPage = 1;
        this.updatePagination();
    }

    updatePagination(): void {
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        this.pagesArray = Array(this.totalPages).fill(0).map((x, i) => i + 1);

        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        this.paginatedUsers = this.filteredUsers.slice(startIndex, endIndex);
    }

    changePage(page: number): void {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.updatePagination();
        }
    }

    // Filter Change Handlers
    onSearchChange(event: Event): void {
        this.searchTerm = (event.target as HTMLInputElement).value;
        this.applyFilters();
    }

    onRoleChange(event: Event): void {
        this.selectedRole = (event.target as HTMLSelectElement).value;
        this.applyFilters();
    }



    onStatusChange(event: Event): void {
        this.selectedStatus = (event.target as HTMLSelectElement).value;
        this.applyFilters();
    }

    onDateStartChange(event: Event): void {
        this.dateRangeStart = (event.target as HTMLInputElement).value;
        this.applyFilters();
    }

    onDateEndChange(event: Event): void {
        this.dateRangeEnd = (event.target as HTMLInputElement).value;
        this.applyFilters();
    }

    clearFilters(): void {
        this.searchTerm = '';
        this.selectedRole = 'all';
        this.selectedStatus = 'all';
        this.dateRangeStart = '';
        this.dateRangeEnd = '';
        this.applyFilters();
    }

    // Actions
    createUser(): void {
        this.router.navigate(['/usuarios/crear']);
    }

    editUser(id: number): void {
        this.router.navigate(['/usuarios/editar', id]);
    }

    toggleUserStatus(user: User): void {
        const action = user.estado === 'activo' ? 'desactivar' : 'activar';
        if (confirm(`¿Estás seguro de ${action} al usuario ${user.nombre}?`)) {
            const newStatus = user.estado === 'activo' ? 'inactivo' : 'activo';

            // If deactivating, we can use the specific endpoint or the status patch
            // The requirement says "DELETE = desactivar", but also "Reactivar".
            // So for deactivation we use delete (soft delete) and for activation we use patch status.

            if (newStatus === 'inactivo') {
                this.usersService.deactivate(user.id).subscribe({
                    next: () => {
                        this.showToast('Usuario desactivado correctamente');
                        this.loadUsers();
                    },
                    error: (err) => this.showToast('Error al desactivar usuario', 'error')
                });
            } else {
                this.usersService.changeStatus(user.id, 'activo').subscribe({
                    next: () => {
                        this.showToast('Usuario activado correctamente');
                        this.loadUsers();
                    },
                    error: (err) => this.showToast('Error al activar usuario', 'error')
                });
            }
        }
    }

    resetPassword(user: User): void {
        if (confirm(`¿Resetear contraseña para ${user.nombre}? Se generará una nueva.`)) {
            // Optional: Generate a random password here or let backend do it if param is empty
            // Requirement says "opción de password auto-generada". 
            // We'll generate one here to show it to the admin, or let backend handle it.
            // Let's generate a simple one for display purposes if the backend supports returning it, 
            // but the service method takes a password.

            const newPassword = Math.random().toString(36).slice(-8) + 'Aa1!';

            this.usersService.resetPassword(user.id, newPassword).subscribe({
                next: () => {
                    alert(`Contraseña reseteada.\nNueva contraseña temporal: ${newPassword}\n\nPor favor compártela con el usuario.`);
                    this.showToast('Contraseña reseteada correctamente');
                },
                error: (err) => this.showToast('Error al resetear contraseña', 'error')
            });
        }
    }

    // Helpers
    getRoleBadgeClass(rol: string): string {
        const roleMap: { [key: string]: string } = {
            'administrador': 'badge-admin',
            'comercial': 'badge-commercial',
            'tecnico': 'badge-technical',
            'finanzas': 'badge-finance',
            'gerencia': 'badge-management',
            'logistica': 'badge-logistics',
            'prevencion': 'badge-prevention',
            'operador': 'badge-operator'
        };
        return roleMap[rol] || 'badge-default';
    }

    getStatusBadgeClass(estado: string): string {
        return estado === 'activo' ? 'badge-active' : 'badge-inactive';
    }

    showToast(message: string, type: 'success' | 'error' = 'success'): void {
        this.toast = { show: true, message, type };
        setTimeout(() => {
            this.toast.show = false;
        }, 3000);
    }


}

