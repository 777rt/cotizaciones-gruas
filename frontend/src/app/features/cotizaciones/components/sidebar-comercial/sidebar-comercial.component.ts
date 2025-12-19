import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../../auth/services/auth.service';

interface MenuItem {
    label: string;
    icon: string;
    route: string;
    badge?: string;
    badgeColor?: string;
    description?: string;
}

interface MenuSection {
    title?: string;
    items: MenuItem[];
}

@Component({
    selector: 'app-sidebar-comercial',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule],
    templateUrl: './sidebar-comercial.component.html',
    styleUrls: ['./sidebar-comercial.component.css']
})
export class SidebarComercialComponent {
    @Input() isOpen = false;
    @Output() toggle = new EventEmitter<void>();

    userName: string = 'Usuario';
    userRole: string = 'Comercial';
    userInitials: string = 'U';

    menuSections: MenuSection[] = [
        {
            items: [
                {
                    label: 'Panel de Control',
                    icon: 'dashboard',
                    route: '/comercial/dashboard',
                    description: 'Central de Inteligencia del vendedor'
                }
            ]
        },
        {
            title: 'Gestión de Ventas',
            items: [
                {
                    label: 'Pipeline de Oportunidades',
                    icon: 'view_kanban',
                    route: '/comercial/pipeline',
                    badge: '12',
                    badgeColor: 'primary',
                    description: 'Embudo de ventas visual'
                },
                {
                    label: 'Cotizador CPQ',
                    icon: 'calculate',
                    route: '/comercial/cotizador',
                    description: 'Configurador de grúas'
                },
                {
                    label: 'Mis Cotizaciones',
                    icon: 'request_quote',
                    route: '/comercial/cotizaciones',
                    badge: '5',
                    badgeColor: 'success',
                    description: 'Historial de propuestas'
                }
            ]
        },
        {
            title: 'Operaciones',
            items: [
                {
                    label: 'Inventario y Disponibilidad',
                    icon: 'inventory_2',
                    route: '/comercial/inventario',
                    description: 'Vista en tiempo real de la flota'
                },
                {
                    label: 'Logística y Seguimiento',
                    icon: 'local_shipping',
                    route: '/comercial/logistica',
                    badge: '3',
                    badgeColor: 'warning',
                    description: 'Control de equipos en obra'
                }
            ]
        },
        {
            title: 'CRM y Clientes',
            items: [
                {
                    label: 'Clientes y Cuentas',
                    icon: 'business',
                    route: '/comercial/clientes',
                    description: 'CRM B2B'
                },
                {
                    label: 'Contactos',
                    icon: 'contacts',
                    route: '/comercial/contactos',
                    description: 'Directorio de contactos clave'
                }
            ]
        },
        {
            title: 'Recursos y Comisiones',
            items: [
                {
                    label: 'Mis Comisiones',
                    icon: 'payments',
                    route: '/comercial/comisiones',
                    description: 'Logros y transparencia financiera'
                },
                {
                    label: 'Biblioteca Técnica',
                    icon: 'library_books',
                    route: '/comercial/biblioteca',
                    description: 'Recursos y documentos técnicos'
                }
            ]
        }
    ];

    constructor(
        private authService: AuthService,
        private router: Router
    ) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = `${user.nombre || ''} ${user.apellido || ''}`.trim() || user.nombre_usuario || 'Usuario';
            this.userRole = this.formatRole(user.rol || 'comercial');
            this.userInitials = this.getInitials(this.userName);
        }
    }

    formatRole(role: string): string {
        const roleMap: { [key: string]: string } = {
            'comercial': 'Ejecutivo Comercial',
            'vendedor': 'Vendedor',
            'gerente_comercial': 'Gerente Comercial',
            'administrador': 'Administrador'
        };
        return roleMap[role] || role.replace('_', ' ');
    }

    getInitials(name: string): string {
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }

    logout() {
        this.authService.logout();
    }

    navigateTo(route: string) {
        this.router.navigate([route]);
        if (window.innerWidth < 1024) {
            this.toggle.emit(); // Cerrar sidebar en móvil al navegar
        }
    }

    closeSidebar() {
        if (window.innerWidth < 1024) {
            this.toggle.emit();
        }
    }
}
