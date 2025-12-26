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
    @Input() title: string = 'Admin Panel';
    @Input() titleIcon: string = 'admin_panel_settings';
    @Input() menuItems: MenuItem[] = [];
    @Output() toggle = new EventEmitter<void>();

    userName: string = 'Usuario';
    userRole: string = 'Admin';

    // Default menu items (para compatibilidad con admin)
    defaultMenuItems: MenuItem[] = [
        { label: 'Dashboard', icon: 'dashboard', route: '/admin/home' },
        { label: 'Usuarios', icon: 'people', route: '/usuarios' },
        { label: 'Clientes', icon: 'business', route: '/clientes' },
        { label: 'Equipos', icon: 'precision_manufacturing', route: '/equipos' },
        { label: 'Cotizaciones', icon: 'receipt_long', route: '/cotizaciones' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Configuración', icon: 'settings', route: '/configuracion' },
        { label: 'Logs', icon: 'list_alt', route: '/logs' }
    ];

    constructor(
        private authService: AuthService,
        private router: Router
    ) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.nombre_usuario || 'Usuario';
            this.userRole = this.formatRole(user.rol || 'admin');
        }
    }

    ngOnInit() {
        // Si no se pasaron menuItems, usar los default
        if (this.menuItems.length === 0) {
            this.menuItems = this.defaultMenuItems;
        }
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
