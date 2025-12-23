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
        path: 'admin/home',
        loadComponent: () => import('./admin/home-admin/home-admin.component').then(m => m.HomeAdminComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'configuracion',
        loadComponent: () => import('./admin/configuracion/configuracion.component').then(m => m.ConfiguracionComponent),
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
        path: 'usuarios/editar/:id',
        loadComponent: () => import('./features/usuarios/create-user/create-user.component').then(m => m.CreateUserComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'clientes',
        loadComponent: () => import('./features/clientes/components/client-list/client-list.component').then(m => m.ClientListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'clientes/crear',
        loadComponent: () => import('./features/clientes/pages/client-create/client-create.component').then(m => m.ClientCreateComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'clientes/editar/:id',
        loadComponent: () => import('./features/clientes/pages/client-edit/client-edit.component').then(m => m.ClientEditComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'equipos',
        loadComponent: () => import('./features/equipos/components/equipo-list/equipo-list.component').then(m => m.EquipoListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'tecnico'] }
    },
    {
        path: 'equipos/disponibilidad',
        loadComponent: () => import('./features/equipos/components/disponibilidad/disponibilidad.component').then(m => m.DisponibilidadComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'tecnico'] }
    },
    {
        path: 'equipos/crear',
        loadComponent: () => import('./features/equipos/components/equipo-form/equipo-form.component').then(m => m.EquipoFormComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'equipos/editar/:id',
        loadComponent: () => import('./features/equipos/components/equipo-form/equipo-form.component').then(m => m.EquipoFormComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'cotizaciones',
        loadComponent: () => import('./features/cotizaciones/pages/cotizaciones-list/cotizaciones-list.component').then(m => m.CotizacionesListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica', 'finanzas_contabilidad'] }
    },
    {
        path: 'cotizaciones/nueva',
        loadComponent: () => import('./features/cotizaciones/pages/cotizacion-form/cotizacion-form.component').then(m => m.CotizacionFormComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica'] }
    },
    {
        path: 'cotizaciones/editar/:id',
        loadComponent: () => import('./features/cotizaciones/pages/cotizador-cpq/cotizador-cpq.component').then(m => m.CotizadorCpqComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica'] }
    },
    {
        path: 'cotizaciones/:id',
        loadComponent: () => import('./features/cotizaciones/pages/cotizacion-detalle/cotizacion-detalle.component').then(m => m.CotizacionDetalleComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica', 'finanzas_contabilidad'] }
    },
    {
        path: 'notifications/config',
        loadComponent: () => import('./features/notifications/alert-config/alert-config.component').then(m => m.AlertConfigComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    // --- MÓDULO DE INVENTARIO (ADMINISTRACIÓN) ---
    {
        path: 'admin/inventory',
        loadComponent: () => import('./features/inventory/layouts/inventory-admin-layout.component').then(m => m.InventoryAdminLayoutComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }, // STRICT ROLE SEPARATION
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                loadComponent: () => import('./features/inventory/pages/inventory-dashboard.component').then(m => m.InventoryDashboardComponent)
            },
            // Placeholders for future routes, redirect to dashboard for now
            { path: 'stock', redirectTo: 'dashboard' },
            { path: 'movements', redirectTo: 'dashboard' },
            { path: 'locations', redirectTo: 'dashboard' }
        ]
    },
    {
        path: 'logs',
        loadComponent: () => import('./features/logs/logs-list/logs-list').then(m => m.LogsListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    // Área Comercial
    {
        path: 'comercial',
        loadComponent: () => import('./features/cotizaciones/components/comercial-layout/comercial-layout.component').then(m => m.ComercialLayoutComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'gerente_comercial'] },
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                loadComponent: () => import('./features/cotizaciones/pages/dashboard-comercial/dashboard-comercial.component').then(m => m.DashboardComercialComponent)
            },
            {
                path: 'pipeline',
                loadComponent: () => import('./features/cotizaciones/pages/pipeline/pipeline.component').then(m => m.PipelineComponent)
            },
            {
                path: 'cotizador',
                loadComponent: () => import('./features/cotizaciones/pages/cotizaciones-list/cotizaciones-list.component').then(m => m.CotizacionesListComponent)
            },
            {
                path: 'cotizador/nueva',
                loadComponent: () => import('./features/cotizaciones/pages/cotizador-cpq/cotizador-cpq.component').then(m => m.CotizadorCpqComponent)
            },
            {
                path: 'cotizador/editar/:id',
                loadComponent: () => import('./features/cotizaciones/pages/cotizador-cpq/cotizador-cpq.component').then(m => m.CotizadorCpqComponent)
            },
            {
                path: 'calendario-flota',
                loadComponent: () => import('./features/cotizaciones/pages/calendario-flota/calendario-flota.component').then(m => m.CalendarioFlotaComponent)
            },
            {
                path: 'inventario',
                loadComponent: () => import('./features/equipos/components/equipo-list/equipo-list.component').then(m => m.EquipoListComponent)
            },
            {
                path: 'logistica',
                loadComponent: () => import('./features/logistics/pages/logistics-dashboard.component').then(m => m.LogisticsDashboardComponent)
            },

            {
                path: 'cuentas',
                loadComponent: () => import('./features/cuentas/pages/cuenta-list/cuenta-list.component').then(m => m.CuentaListComponent)
            },
            {
                path: 'cuentas/nueva',
                loadComponent: () => import('./features/cuentas/pages/cuenta-detail/cuenta-detail.component').then(m => m.CuentaDetailComponent)
            },
            {
                path: 'cuentas/editar/:id',
                loadComponent: () => import('./features/cuentas/pages/cuenta-detail/cuenta-detail.component').then(m => m.CuentaDetailComponent)
            },
            {
                path: 'clientes',
                loadComponent: () => import('./features/cuentas/pages/comercial-client-list/comercial-client-list.component').then(m => m.ComercialClientListComponent)
            },
            {
                path: 'contactos',
                loadComponent: () => import('./features/contacts/pages/contact-list/contact-list.component').then(m => m.ContactListComponent)
            },
            {
                path: 'contactos/nuevo',
                loadComponent: () => import('./features/contacts/pages/contact-form/contact-form.component').then(m => m.ContactFormComponent)
            },
            {
                path: 'contactos/editar/:id',
                loadComponent: () => import('./features/contacts/pages/contact-form/contact-form.component').then(m => m.ContactFormComponent)
            },
            {
                path: 'comisiones',
                loadComponent: () => import('./features/comisiones/pages/dashboard/comisiones-dashboard.component').then(m => m.ComisionesDashboardComponent)
            },
            {
                path: 'biblioteca',
                loadComponent: () => import('./features/biblioteca/pages/dashboard/biblioteca-dashboard.component').then(m => m.BibliotecaDashboardComponent)
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'auth'
    }
];
