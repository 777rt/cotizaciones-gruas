import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '@app/domains/auth/data-access/auth.service';

export interface MenuItem {
    label: string;
    icon: string;
    route: string;
    exactMatch?: boolean; // Added optional property
}

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule],
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
    @Input() isOpen = false;
    @Input() title: string = 'Panel de Administración';
    @Input() titleIcon: string = 'admin_panel_settings';
    @Input() menuItems: MenuItem[] = [];
    @Output() toggle = new EventEmitter<void>();

    userName: string = 'Usuario';
    userRole: string = 'Admin';

    // Default menu items (para compatibilidad con admin)
    // Updated to match the "clean" design requested and correct URLs
    defaultMenuItems: MenuItem[] = [
        { label: 'Panel de Control', icon: 'dashboard', route: '/admin/home' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Gestión de Usuarios', icon: 'people', route: '/admin/usuarios' },
        { label: 'Gestión de Clientes', icon: 'business', route: '/admin/clientes' },
        { label: 'Inventario de Equipos', icon: 'local_shipping', route: '/admin/equipos' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Cotizaciones', icon: 'description', route: '/cotizaciones' },
        { label: 'Reportes y Métricas', icon: 'bar_chart', route: '/admin/reportes' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Configuración General', icon: 'settings', route: '/configuracion' },
        { label: 'Logs del Sistema', icon: 'list_alt', route: '/logs' }
    ];

    constructor(
        private authService: AuthService,
        private router: Router
    ) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.nombreUsuario || 'Usuario';
            this.userRole = this.formatRole(user.rol || 'admin');
        }
    }

    ngOnInit() {
        // Si no se pasaron menuItems, o el array está vacío, usar los default
        if (!this.menuItems || this.menuItems.length === 0) {
            this.menuItems = this.defaultMenuItems;
        }
        console.log('🔍 Sidebar menuItems:', this.menuItems);
        console.log('📍 Ruta de Inventario:', this.menuItems.find(m => m.label.includes('Inventario')));
    }

    formatRole(role: string): string {
        const roleMap: { [key: string]: string } = {
            'administrador': 'Administrador',
            'comercial': 'Comercial',
            'vendedor': 'Vendedor',
            'gerente_comercial': 'Gerente Comercial'
        };
        return roleMap[role] || role.replace('_', ' ');
    }

    logout() {
        this.authService.logout();
    }

    navigateTo(path: string) {
        this.router.navigate([path]);
        if (window.innerWidth < 1024) {
            this.toggle.emit(); // Cerrar sidebar en movil al navegar
        }
    }
}
