import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../auth/services/auth.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>Dashboard - Cotizaciones Grúas</h1>
        <div class="user-info">
          <span>Bienvenido, {{ userName }}</span>
          <button (click)="logout()" class="btn-logout">Cerrar Sesión</button>
        </div>
      </header>
      <main class="dashboard-content">
        <p>Sistema de cotizaciones funcionando correctamente.</p>
      </main>
    </div>
  `,
    styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: #f5f5f5;
    }
    
    .dashboard-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .dashboard-header h1 {
      margin: 0;
      font-size: 24px;
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    
    .btn-logout {
      background: rgba(255,255,255,0.2);
      color: white;
      border: 1px solid rgba(255,255,255,0.3);
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .btn-logout:hover {
      background: rgba(255,255,255,0.3);
    }
    
    .dashboard-content {
      padding: 40px;
      max-width: 1200px;
      margin: 0 auto;
    }
  `]
})
export class DashboardComponent {
    userName: string = '';

    constructor(
        private authService: AuthService,
        private router: Router
    ) {
        const user = this.authService.currentUserValue;
        this.userName = user ? `${user.nombre} ${user.apellido}` : 'Usuario';
    }

    logout(): void {
        this.authService.logout();
    }
}
