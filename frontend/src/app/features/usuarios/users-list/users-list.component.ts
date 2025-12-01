import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { UsersService, User } from '../services/users.service';

@Component({
    selector: 'app-users-list',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './users-list.component.html',
    styleUrls: ['./users-list.component.css']
})
export class UsersListComponent implements OnInit {
    users: User[] = [];
    filteredUsers: User[] = [];
    loading = false;
    searchTerm = '';
    selectedRole = 'all';

    roles = [
        { value: 'all', label: 'Todos los Roles' },
        { value: 'administrador', label: 'Administrador' },
        { value: 'comercial', label: 'Comercial' },
        { value: 'tecnico', label: 'Técnico' },
        { value: 'finanzas', label: 'Finanzas' },
        { value: 'gerencia', label: 'Gerencia' }
    ];

    constructor(
        private usersService: UsersService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadUsers();
    }

    loadUsers(): void {
        this.loading = true;
        this.usersService.getAll().subscribe({
            next: (users) => {
                this.users = users;
                this.applyFilters();
                this.loading = false;
            },
            error: (error) => {
                console.error('Error loading users:', error);
                this.loading = false;
            }
        });
    }

    applyFilters(): void {
        this.filteredUsers = this.users.filter(user => {
            const matchesSearch =
                user.nombre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                user.apellido.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                user.nombre_usuario.toLowerCase().includes(this.searchTerm.toLowerCase());

            const matchesRole = this.selectedRole === 'all' || user.rol === this.selectedRole;

            return matchesSearch && matchesRole;
        });
    }

    onSearchChange(event: Event): void {
        this.searchTerm = (event.target as HTMLInputElement).value;
        this.applyFilters();
    }

    onRoleChange(event: Event): void {
        this.selectedRole = (event.target as HTMLSelectElement).value;
        this.applyFilters();
    }

    createUser(): void {
        this.router.navigate(['/usuarios/crear']);
    }

    editUser(id: number): void {
        this.router.navigate(['/usuarios/editar', id]);
    }

    deleteUser(user: User): void {
        if (confirm(`¿Estás seguro de eliminar al usuario ${user.nombre} ${user.apellido}?`)) {
            this.usersService.delete(user.id).subscribe({
                next: () => {
                    this.loadUsers();
                },
                error: (error) => {
                    console.error('Error deleting user:', error);
                    alert('Error al eliminar el usuario');
                }
            });
        }
    }

    getRoleBadgeClass(rol: string): string {
        const roleMap: { [key: string]: string } = {
            'administrador': 'badge-admin',
            'comercial': 'badge-commercial',
            'tecnico': 'badge-technical',
            'finanzas': 'badge-finance',
            'gerencia': 'badge-management'
        };
        return roleMap[rol] || 'badge-default';
    }
}
