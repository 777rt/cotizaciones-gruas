import { Routes } from '@angular/router';
import { AuthGuard } from './domains/auth/util-auth/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'auth/login',
        pathMatch: 'full'
    },
    {
        path: 'auth',
        loadChildren: () => import('./domains/auth/feature-auth/auth.routes').then(m => m.AUTH_ROUTES)
    },
    {
        path: 'home',
        loadComponent: () => import('./domains/home/feature-home/home.component').then(m => m.HomeComponent),
        canActivate: [AuthGuard]
    },

    {
        path: 'admin/home',
        loadComponent: () => import('./domains/admin/feature-admin/home-admin/home-admin.component').then(m => m.HomeAdminComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'configuracion',
        loadComponent: () => import('./domains/admin/feature-admin/configuracion/configuracion.component').then(m => m.ConfiguracionComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'admin/reportes',
        loadComponent: () => import('./domains/admin/feature-admin/reportes/reportes.component').then(m => m.ReportesComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'admin/usuarios',
        loadComponent: () => import('./domains/iam/feature-users/users-list/users-list.component').then(m => m.UsersListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'admin/usuarios/crear',
        loadComponent: () => import('./domains/iam/feature-users/create-user/create-user.component').then(m => m.CreateUserComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'admin/usuarios/editar/:id',
        loadComponent: () => import('./domains/iam/feature-users/create-user/create-user.component').then(m => m.CreateUserComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    {
        path: 'admin/clientes',
        loadComponent: () => import('./domains/customers/feature-customers/client-list/client-list.component').then(m => m.ClientListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'admin/clientes/crear',
        loadComponent: () => import('./domains/customers/feature-customers/client-create/client-create.component').then(m => m.ClientCreateComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'admin/clientes/editar/:id',
        loadComponent: () => import('./domains/customers/feature-customers/client-edit/client-edit.component').then(m => m.ClientEditComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'admin/equipos',
        loadComponent: () => import('./domains/equipos/feature-equipos/equipo-list/equipo-list.component').then(m => m.EquipoListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'operaciones'] }
    },
    {
        path: 'admin/disponibilidad',
        loadComponent: () => import('./domains/admin/feature-admin/disponibilidad-admin/disponibilidad-admin.component').then(m => m.DisponibilidadAdminComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'operaciones'] }
    },
    {
        path: 'equipos/disponibilidad',
        loadComponent: () => import('./domains/equipos/feature-equipos/disponibilidad/disponibilidad.component').then(m => m.DisponibilidadComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'tecnico'] }
    },
    {
        path: 'admin/equipos/crear',
        loadComponent: () => import('./domains/equipos/feature-equipos/equipo-form/equipo-form.component').then(m => m.EquipoFormComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'admin/equipos/editar/:id',
        loadComponent: () => import('./domains/equipos/feature-equipos/equipo-form/equipo-form.component').then(m => m.EquipoFormComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial'] }
    },
    {
        path: 'cotizaciones',
        loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/cotizaciones-list/cotizaciones-list.component').then(m => m.CotizacionesListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica', 'finanzas_contabilidad'] }
    },
    {
        path: 'cotizaciones/nueva',
        loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/cotizacion-form/cotizacion-form.component').then(m => m.CotizacionFormComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica'] }
    },
    {
        path: 'cotizaciones/editar/:id',
        loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/cotizador-cpq/cotizador-cpq.component').then(m => m.CotizadorCpqComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica'] }
    },
    {
        path: 'cotizaciones/:id',
        loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/cotizacion-detalle/cotizacion-detalle.component').then(m => m.CotizacionDetalleComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador', 'comercial', 'oficina_tecnica', 'finanzas_contabilidad'] }
    },
    {
        path: 'notifications/config',
        loadComponent: () => import('./domains/notifications/feature-notifications/alert-config/alert-config.component').then(m => m.AlertConfigComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    // --- MÓDULO DE INVENTARIO (ADMINISTRACIÓN) ---
    {
        path: 'admin/inventory',
        loadComponent: () => import('./domains/inventory/ui-inventory/layouts/inventory-admin-layout.component').then(m => m.InventoryAdminLayoutComponent),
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
                loadComponent: () => import('./domains/inventory/feature-inventory/inventory-dashboard.component').then(m => m.InventoryDashboardComponent)
            },
            // Placeholders for future routes, redirect to dashboard for now
            { path: 'stock', redirectTo: 'dashboard' },
            { path: 'movements', redirectTo: 'dashboard' },
            { path: 'locations', redirectTo: 'dashboard' }
        ]
    },
    {
        path: 'logs',
        loadComponent: () => import('./domains/observability/feature-logs/logs-list/logs-list').then(m => m.LogsListComponent),
        canActivate: [AuthGuard],
        data: { roles: ['administrador'] }
    },
    // Área Comercial
    {
        path: 'comercial',
        loadComponent: () => import('./domains/cotizaciones/ui-cotizaciones/comercial-layout/comercial-layout.component').then(m => m.ComercialLayoutComponent),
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
                loadComponent: () => import('./domains/dashboard/feature-dashboard/executive-dashboard/executive-dashboard.component').then(m => m.ExecutiveDashboardComponent)
            },
            {
                path: 'pipeline',
                loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/pipeline/pipeline.component').then(m => m.PipelineComponent)
            },
            {
                path: 'cotizador',
                loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/cotizaciones-list/cotizaciones-list.component').then(m => m.CotizacionesListComponent)
            },
            {
                path: 'cotizador/nueva',
                loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/cotizacion-form/cotizacion-form.component').then(m => m.CotizacionFormComponent)
            },
            {
                path: 'cotizador/editar/:id',
                loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/cotizacion-form/cotizacion-form.component').then(m => m.CotizacionFormComponent)
            },
            {
                path: 'calendario-flota',
                loadComponent: () => import('./domains/cotizaciones/feature-cotizaciones/calendario-flota/calendario-flota.component').then(m => m.CalendarioFlotaComponent)
            },
            {
                path: 'inventario',
                loadComponent: () => import('./domains/equipos/feature-equipos/equipo-list/equipo-list.component').then(m => m.EquipoListComponent)
            },
            {
                path: 'geolocalizacion',
                loadComponent: () => import('./domains/equipos/feature-equipos/disponibilidad/disponibilidad.component').then(m => m.DisponibilidadComponent)
            },
            {
                path: 'logistica',
                loadComponent: () => import('./domains/logistics/feature-logistics/logistics-dashboard.component').then(m => m.LogisticsDashboardComponent)
            },

            {
                path: 'cuentas',
                loadComponent: () => import('./domains/customers/feature-accounts/cuenta-list/cuenta-list.component').then(m => m.CuentaListComponent)
            },
            {
                path: 'cuentas/nueva',
                loadComponent: () => import('./domains/customers/feature-accounts/cuenta-detail/cuenta-detail.component').then(m => m.CuentaDetailComponent)
            },
            {
                path: 'cuentas/editar/:id',
                loadComponent: () => import('./domains/customers/feature-accounts/cuenta-detail/cuenta-detail.component').then(m => m.CuentaDetailComponent)
            },
            {
                path: 'clientes',
                loadComponent: () => import('./domains/customers/feature-accounts/comercial-client-list/comercial-client-list.component').then(m => m.ComercialClientListComponent)
            },
            {
                path: 'contactos',
                loadComponent: () => import('./domains/customers/feature-contacts/contact-list/contact-list.component').then(m => m.ContactListComponent)
            },
            {
                path: 'contactos/nuevo',
                loadComponent: () => import('./domains/customers/feature-contacts/contact-form/contact-form.component').then(m => m.ContactFormComponent)
            },
            {
                path: 'contactos/editar/:id',
                loadComponent: () => import('./domains/customers/feature-contacts/contact-form/contact-form.component').then(m => m.ContactFormComponent)
            },
            {
                path: 'comisiones',
                loadComponent: () => import('./domains/comisiones/feature-comisiones/dashboard/comisiones-dashboard.component').then(m => m.ComisionesDashboardComponent)
            },
            {
                path: 'biblioteca',
                loadComponent: () => import('./domains/biblioteca/feature-biblioteca/dashboard/biblioteca-dashboard.component').then(m => m.BibliotecaDashboardComponent)
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'auth'
    }
];
