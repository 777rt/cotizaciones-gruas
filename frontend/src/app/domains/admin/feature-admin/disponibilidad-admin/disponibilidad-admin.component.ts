import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../../../shared/ui-common/sidebar/sidebar.component';
import { CalendarioFlotaComponent } from '../../../cotizaciones/feature-cotizaciones/calendario-flota/calendario-flota.component';

@Component({
    selector: 'app-disponibilidad-admin',
    standalone: true,
    imports: [CommonModule, RouterModule, SidebarComponent, CalendarioFlotaComponent],
    templateUrl: './disponibilidad-admin.component.html',
    styleUrls: ['./disponibilidad-admin.component.css']
})
export class DisponibilidadAdminComponent {
    sidebarOpen = false;

    toggleSidebar() {
        this.sidebarOpen = !this.sidebarOpen;
    }
}
