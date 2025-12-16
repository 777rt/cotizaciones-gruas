import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule],
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
    @Input() isOpen = false;
    @Output() toggle = new EventEmitter<void>();

    userName: string = 'Usuario';
    userRole: string = 'Admin';

    constructor(
        private authService: AuthService,
        private router: Router
    ) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = user.nombre || user.nombre_usuario || 'Usuario';
            // Asumimos rol por ahora o lo sacamos del usuario si existe
        }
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
