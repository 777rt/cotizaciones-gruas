# Módulo de Autenticación

## Descripción
Este módulo maneja toda la lógica de autenticación de la aplicación, incluyendo login, logout, guards y interceptors.

## Estructura

```
auth/
├── guards/
│   └── auth.guard.ts          # Guard para proteger rutas
├── interceptors/
│   └── auth.interceptor.ts    # Interceptor para agregar token a requests
├── login/
│   ├── login.component.ts     # Componente de login
│   ├── login.component.html   # Template del login
│   └── login.component.css    # Estilos del login
├── services/
│   └── auth.service.ts        # Servicio de autenticación
├── auth-routing.module.ts     # Rutas del módulo
└── auth.module.ts             # Módulo de autenticación
```

## Características

### AuthService
- ✅ Manejo seguro de localStorage (compatible con SSR)
- ✅ Login con email y password
- ✅ Logout con limpieza de datos
- ✅ Verificación de autenticación
- ✅ Gestión de roles de usuario
- ✅ Refresh de datos de usuario
- ✅ BehaviorSubject para estado reactivo

### LoginComponent
- ✅ Formulario reactivo con validaciones
- ✅ Manejo de errores detallado
- ✅ Loading state
- ✅ Toggle de visibilidad de contraseña
- ✅ Diseño moderno y responsive
- ✅ Prevención de memory leaks con takeUntil

### AuthGuard
- ✅ Protección de rutas
- ✅ Verificación de roles
- ✅ Redirección automática

### AuthInterceptor
- ✅ Inyección automática de token
- ✅ Manejo de errores 401
- ✅ Logout automático en caso de token inválido

## Uso

### Proteger una ruta
```typescript
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [AuthGuard]
}
```

### Proteger una ruta con roles específicos
```typescript
{
  path: 'admin',
  component: AdminComponent,
  canActivate: [AuthGuard],
  data: { roles: ['admin', 'superadmin'] }
}
```

### Usar el servicio de autenticación
```typescript
constructor(private authService: AuthService) {}

// Login
this.authService.login(email, password).subscribe({
  next: (response) => console.log('Login exitoso'),
  error: (error) => console.error('Error en login')
});

// Logout
this.authService.logout();

// Verificar autenticación
if (this.authService.isAuthenticated) {
  // Usuario autenticado
}

// Obtener usuario actual
const user = this.authService.currentUserValue;

// Verificar rol
if (this.authService.hasRole('admin')) {
  // Usuario es admin
}
```

## Configuración

### Environment
Asegúrate de configurar la URL de la API en `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api/v1'
};
```

## Mejoras Implementadas

1. **Compatibilidad SSR**: Uso de `isPlatformBrowser` para detectar el entorno
2. **Manejo de errores**: Try-catch en operaciones de localStorage
3. **Validaciones robustas**: Verificación de token y usuario
4. **Memory leak prevention**: Uso de `takeUntil` en subscripciones
5. **Trim de email**: Eliminación de espacios en blanco
6. **Mensajes de error específicos**: Diferentes mensajes según el código de error HTTP

## Notas de Seguridad

- El token se almacena en localStorage (considera usar httpOnly cookies en producción)
- Las contraseñas nunca se almacenan localmente
- El interceptor agrega automáticamente el token a todas las requests
- El guard verifica tanto el token como la existencia del usuario
