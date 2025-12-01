import { Routes } from '@angular/router';
import { AuthGuard } from './auth/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'auth',
        pathMatch: 'full'
    },
    {
        path: 'auth',
        loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
    },
    {
        path: 'home',
        loadComponent: () => import('./home/home.component').then(m => m.HomeComponent),
        canActivate: [AuthGuard]
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [AuthGuard]
    },
    {
        path: 'admin/home',
        loadComponent: () => import('./admin/home-admin/home-admin.component').then(m => m.HomeAdminComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'usuarios',
        loadComponent: () => import('./features/usuarios/users-list/users-list.component').then(m => m.UsersListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'usuarios/crear',
        loadComponent: () => import('./features/usuarios/create-user/create-user.component').then(m => m.CreateUserComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: '**',
        redirectTo: 'auth'
    }
];
