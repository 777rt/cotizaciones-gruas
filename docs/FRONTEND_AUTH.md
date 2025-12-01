# Documentación del Sistema de Autenticación - Frontend

## 📋 Resumen de Implementación

Se ha creado un sistema completo de autenticación en Angular que se conecta con el backend de NestJS.

---

## 🗂️ Estructura de Archivos Creados/Modificados

```
frontend/src/app/auth/
├── guards/
│   └── auth.guard.ts              ✨ NUEVO - Protege rutas
├── interceptors/
│   └── auth.interceptor.ts        ✨ NUEVO - Agrega token a requests
├── login/
│   ├── login.component.ts         ✅ CORREGIDO
│   ├── login.component.html       ✅ CORREGIDO
│   └── login.component.css        ✅ MEJORADO
├── services/
│   └── auth.service.ts            ✅ IMPLEMENTADO COMPLETO
├── auth.module.ts                 ✅ CONFIGURADO
└── auth-routing.module.ts         ✅ CONFIGURADO
```

---

## 🔧 Archivos Implementados

### 1. **auth.service.ts** ✨ COMPLETO

**Características:**
- ✅ Manejo de login con Observable
- ✅ Gestión de token en localStorage
- ✅ BehaviorSubject para estado del usuario
- ✅ Métodos de verificación de autenticación
- ✅ Verificación de roles
- ✅ Logout automático
- ✅ Headers con token para requests

**Métodos principales:**
```typescript
login(email, password): Observable<LoginResponse>
logout(): void
getToken(): string | null
isAuthenticated: boolean
currentUserValue: User | null
hasRole(role): boolean
hasAnyRole(roles[]): boolean
getAuthHeaders(): HttpHeaders
```

**Interfaz de Request:**
```typescript
{
  email: string;
  password: string;
}
```

**Interfaz de Response:**
```typescript
{
  access_token: string;
  token_type: string;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    nombre_usuario: string;
    rol: string;
    foto_perfil: string | null;
  }
}
```

---

### 2. **login.component.ts** ✅ CORREGIDO

**Cambios realizados:**
- ✅ Cambiado de `usuario` a `email` para coincidir con backend
- ✅ Agregada validación de email con `Validators.email`
- ✅ Agregada validación de longitud mínima de contraseña (6 caracteres)
- ✅ Implementado estado de carga (`isLoading`)
- ✅ Implementado toggle de visibilidad de contraseña
- ✅ Manejo mejorado de errores con mensajes específicos
- ✅ Redirección automática si ya está autenticado
- ✅ Getter `f` para acceso fácil a controles del formulario
- ✅ Método `markFormGroupTouched` para mostrar errores de validación

**Validaciones:**
- Email requerido y formato válido
- Contraseña requerida y mínimo 6 caracteres

---

### 3. **login.component.html** ✅ NUEVO TEMPLATE

**Características:**
- ✅ Formulario reactivo con `[formGroup]`
- ✅ Validación en tiempo real
- ✅ Mensajes de error personalizados por campo
- ✅ Toggle de visibilidad de contraseña (👁️/🙈)
- ✅ Estado de carga en botón
- ✅ Mensaje de error global
- ✅ Diseño responsive

---

### 4. **login.component.css** ✅ MEJORADO

**Mejoras:**
- ✅ Diseño moderno con gradiente de fondo
- ✅ Animaciones suaves (fadeIn, shake)
- ✅ Estados hover y focus mejorados
- ✅ Indicadores visuales de error
- ✅ Botón de toggle de contraseña
- ✅ Responsive design
- ✅ Sombras y bordes modernos

---

### 5. **auth.interceptor.ts** ✨ NUEVO

**Funcionalidad:**
- Intercepta todas las peticiones HTTP
- Agrega automáticamente el token JWT a los headers
- Maneja errores 401 (no autorizado) haciendo logout automático

**Uso automático:** No requiere configuración adicional, se aplica a todas las peticiones HTTP.

---

### 6. **auth.guard.ts** ✨ NUEVO

**Funcionalidad:**
- Protege rutas que requieren autenticación
- Verifica roles de usuario si están definidos
- Redirige al login si no está autenticado
- Guarda la URL de retorno para redirigir después del login

**Uso en rutas:**
```typescript
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [AuthGuard]
}

// Con roles específicos
{
  path: 'admin',
  component: AdminComponent,
  canActivate: [AuthGuard],
  data: { roles: ['ADMIN'] }
}
```

---

### 7. **auth.module.ts** ✅ CONFIGURADO

**Importaciones:**
- `CommonModule` - Directivas comunes de Angular
- `ReactiveFormsModule` - Formularios reactivos
- `HttpClientModule` - Cliente HTTP
- `AuthRoutingModule` - Rutas del módulo

**Providers:**
- `AuthService` - Servicio de autenticación
- `AuthGuard` - Guard de rutas
- `AuthInterceptor` - Interceptor HTTP (configurado como multi)

---

### 8. **auth-routing.module.ts** ✅ CONFIGURADO

**Rutas:**
- `/auth` → Redirige a `/auth/login`
- `/auth/login` → Componente de login

---

## 🚀 Flujo de Autenticación

### **Login:**
1. Usuario ingresa email y contraseña
2. Se valida el formulario
3. Se envía request a `POST /api/v1/auth/login`
4. Backend valida credenciales
5. Backend retorna token y datos de usuario
6. Frontend guarda token en localStorage
7. Frontend guarda usuario en BehaviorSubject
8. Redirige a `/dashboard`

### **Requests Autenticados:**
1. Usuario hace una petición (ej: GET /api/v1/users/profile)
2. AuthInterceptor intercepta la petición
3. Agrega header: `Authorization: Bearer {token}`
4. Envía la petición al backend
5. Si es 401, hace logout automático

### **Protección de Rutas:**
1. Usuario intenta acceder a ruta protegida
2. AuthGuard verifica si está autenticado
3. Si no → Redirige a `/auth/login`
4. Si sí → Verifica roles (si están definidos)
5. Si tiene rol → Permite acceso
6. Si no tiene rol → Redirige a `/dashboard`

---

## 📝 Configuración Necesaria

### **1. Configurar URL del Backend**

En `auth.service.ts`, línea 38:
```typescript
private apiUrl = 'http://localhost:3000/api/v1';
```

Cambiar según tu entorno:
- Desarrollo: `http://localhost:3000/api/v1`
- Producción: `https://api.tudominio.com/api/v1`

### **2. Agregar HttpClientModule al AppModule**

Si no está agregado, en `app.module.ts`:
```typescript
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [
    HttpClientModule,
    // ... otros imports
  ]
})
```

---

## 🎯 Ejemplos de Uso

### **Verificar si está autenticado en componente:**
```typescript
constructor(private authService: AuthService) {}

ngOnInit() {
  if (this.authService.isAuthenticated) {
    console.log('Usuario autenticado');
  }
}
```

### **Obtener usuario actual:**
```typescript
const user = this.authService.currentUserValue;
console.log(user?.nombre);
```

### **Suscribirse a cambios de usuario:**
```typescript
this.authService.currentUser.subscribe(user => {
  if (user) {
    console.log('Usuario logueado:', user.nombre);
  } else {
    console.log('Usuario no logueado');
  }
});
```

### **Verificar rol:**
```typescript
if (this.authService.hasRole('ADMIN')) {
  console.log('Es administrador');
}

if (this.authService.hasAnyRole(['ADMIN', 'MANAGER'])) {
  console.log('Es admin o manager');
}
```

### **Hacer logout:**
```typescript
logout() {
  this.authService.logout();
  // Automáticamente redirige a /auth/login
}
```

---

## ✅ Checklist de Verificación

- [x] AuthService implementado con todas las funcionalidades
- [x] LoginComponent corregido y funcionando
- [x] Template HTML con validaciones
- [x] CSS moderno y responsive
- [x] AuthInterceptor configurado
- [x] AuthGuard implementado
- [x] AuthModule configurado
- [x] Routing configurado
- [ ] HttpClientModule agregado al AppModule (verificar)
- [ ] URL del backend configurada correctamente
- [ ] Ruta `/dashboard` existe en el proyecto

---

## 🔐 Seguridad Implementada

1. ✅ Token JWT en localStorage (considerar httpOnly cookies en producción)
2. ✅ Interceptor automático para agregar token
3. ✅ Logout automático en error 401
4. ✅ Validación de email en frontend
5. ✅ Validación de longitud de contraseña
6. ✅ Protección de rutas con AuthGuard
7. ✅ Verificación de roles

---

## 📌 Próximos Pasos Recomendados

1. Crear componente Dashboard
2. Implementar refresh token
3. Agregar "Recordarme" (remember me)
4. Implementar "Olvidé mi contraseña"
5. Agregar registro de usuarios
6. Implementar 2FA (opcional)
7. Agregar tests unitarios

---

**El sistema de autenticación está completo y listo para usar.** 🎉
