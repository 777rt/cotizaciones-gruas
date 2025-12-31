import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { UsersService, User, DashboardStats } from '../../data-access/users.service';
import { RutFormatPipe } from '@app/shared/util-common/rut-format.pipe';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { SidebarComponent } from '@app/shared/ui-common/sidebar/sidebar.component';

import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-users-list',
    standalone: true,
    imports: [CommonModule, RouterModule, SidebarComponent, RutFormatPipe, MatIconModule, NgChartsModule, MatTooltipModule],
    templateUrl: './users-list.component.html',
    styleUrls: ['./users-list.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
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

    // Stats & Charts
    dashboardStats: DashboardStats | null = null;
    currentView: 'list' | 'stats' = 'stats'; // Default to stats view as requested

    public trendChartData: ChartConfiguration<'line'>['data'] = {
        labels: [],
        datasets: [
            {
                data: [],
                label: 'Nuevos Usuarios',
                fill: false, // Remove fill for cleaner look
                tension: 0.4,
                borderColor: '#2563eb', // Standard SaaS Blue
                borderWidth: 3,
                pointBackgroundColor: '#2563eb',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#2563eb',
                pointRadius: 4
            }
        ]
    };
    public trendChartOptions: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: '#1e293b',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                displayColors: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#f1f5f9'
                },
                ticks: {
                    font: { size: 11 }
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    font: { size: 11 }
                }
            }
        }
    };

    public distributionChartData: ChartConfiguration<'doughnut'>['data'] = {
        labels: ['Nuevos (Último Mes)', 'Recurrentes'],
        datasets: [
            {
                data: [0, 0],
                backgroundColor: ['#2563eb', '#e2e8f0'], // Blue and Slate
                hoverBackgroundColor: ['#1d4ed8', '#cbd5e1'],
                borderWidth: 0
            }
        ]
    };
    public distributionChartOptions: ChartOptions<'doughnut'> = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '80%',
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: { size: 12, weight: 600 }
                }
            }
        }
    };

    // Old simple stats (can keep or remove, but keeping for list summary if needed)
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
        private authService: AuthService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.checkScreenSize(); // Auto-open sidebar on desktop
        this.loadUsers();
        this.loadDashboardStats();
        const user = this.authService.currentUserValue;
        this.userName = user?.nombreUsuario || 'Usuario';
        this.userRole = user?.rol || '';
        this.cdr.markForCheck();
    }

    checkScreenSize() {
        if (window.innerWidth >= 1024) {
            this.sidebarOpen = true;
        }
    }

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
        this.cdr.markForCheck();
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
        this.sidebarOpen = false;
        this.cdr.markForCheck();
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    loadUsers(): void {
        this.loading = true;
        this.cdr.markForCheck();
        this.usersService.getAll().subscribe({
            next: (users: User[]) => {
                this.users = users;
                this.calculateStats();
                this.applyFilters();
                this.loading = false;
                this.cdr.markForCheck();
            },
            error: (error: any) => {
                console.error('Error loading users:', error);
                this.showToast('Error al cargar usuarios', 'error');
                this.loading = false;
                this.cdr.markForCheck();
            }
        });
    }

    loadDashboardStats() {
        this.usersService.getDashboardStats().subscribe({
            next: (data: DashboardStats) => {
                this.dashboardStats = data;
                this.updateCharts(data);
                this.cdr.markForCheck();
            },
            error: (err: any) => console.error('Error loading stats', err)
        });
    }

    updateCharts(data: DashboardStats) {
        if (!data) return;

        // Defer chart update significantly to unblock initial render/sidebar
        setTimeout(() => {
            if (data.trendData) {
                this.trendChartData.labels = data.trendData.map(d => d.month);
                this.trendChartData.datasets[0].data = data.trendData.map(d => +d.count);
                this.trendChartData = { ...this.trendChartData };
            }

            if (data.newVsRecurring) {
                this.distributionChartData.datasets[0].data = [data.newVsRecurring.new, data.newVsRecurring.recurring];
                this.distributionChartData = { ...this.distributionChartData };
            }
            this.cdr.markForCheck();
        }, 300);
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
        this.router.navigate(['/admin/usuarios/crear']);
    }

    editUser(id: number): void {
        this.router.navigate(['/admin/usuarios/editar', id]);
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
                    error: (err: any) => this.showToast('Error al desactivar usuario', 'error')
                });
            } else {
                this.usersService.changeStatus(user.id, 'activo').subscribe({
                    next: () => {
                        this.showToast('Usuario activado correctamente');
                        this.loadUsers();
                    },
                    error: (err: any) => this.showToast('Error al activar usuario', 'error')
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
                error: (err: any) => this.showToast('Error al resetear contraseña', 'error')
            });
        }
    }

    deleteUser(user: User): void {
        if (confirm(`⚠️ ADVERTENCIA: ¿Estás seguro de ELIMINAR PERMANENTEMENTE al usuario ${user.nombre} ${user.apellido}?\n\nEsta acción NO se puede deshacer.\n\nSi solo quieres desactivar temporalmente, usa el botón de desactivar.`)) {
            this.usersService.delete(user.id).subscribe({
                next: () => {
                    this.showToast('Usuario eliminado permanentemente');
                    this.loadUsers();
                },
                error: (err: any) => {
                    console.error('Error eliminando usuario:', err);
                    this.showToast('Error al eliminar usuario', 'error');
                }
            });
        }
    }

    // Helpers
    getRoleBadgeClass(rol: string): string {
        const roleMap: { [key: string]: string } = {
            'administrador': 'badge-admin',
            'moderador': 'badge-management',
            'usuario_estandar': 'badge-operator',
            'comercial': 'badge-commercial',
            'finanzas_contabilidad': 'badge-finance',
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


    switchView(view: 'list' | 'stats'): void {
        this.currentView = view;
    }
}

