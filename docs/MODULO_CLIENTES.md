# 📋 Módulo de Gestión de Clientes - Documentación Completa

## 🎯 Descripción General
El módulo de Gestión de Clientes permite crear, editar, listar y administrar la cartera de clientes del sistema de cotizaciones de grúas torre. Implementa control de roles, validaciones estrictas y auditoría completa.

---

## 🏗️ Arquitectura del Sistema

### Backend (NestJS)

#### Estructura de Archivos
```
backend/src/
├── modules/
│   └── clients/
│       ├── entities/
│       │   └── client.entity.ts          # Entidad TypeORM
│       ├── dtos/
│       │   ├── create-client.dto.ts      # DTO de creación
│       │   └── update-client.dto.ts      # DTO de actualización
│       ├── clients.controller.ts         # Controlador REST
│       ├── clients.service.ts            # Lógica de negocio
│       └── clients.module.ts             # Módulo NestJS
└── utils/
    └── rut.utils.ts                      # Utilidades de validación RUT
```

#### Entidad `Client`
**Tabla:** `clientes`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | number | ID autogenerado |
| rut | string | RUT único del cliente (sin puntos, con guion) |
| nombreFantasia | string | Nombre comercial |
| razonSocial | string | Razón social legal |
| giro | string | Actividad económica |
| email | string | Email corporativo |
| telefono | string | Teléfono principal |
| direccion | string | Dirección física |
| comuna | string | Comuna |
| ciudad | string | Ciudad |
| region | string | Región |
| contactoNombre | string | Nombre del contacto principal |
| contactoEmail | string | Email del contacto |
| contactoTelefono | string | Teléfono del contacto |
| estado | enum | 'activo', 'inactivo', 'bloqueado' |
| creadoPor | User | Relación con usuario creador |
| actualizadoPor | User | Relación con último editor |
| createdAt | timestamp | Fecha de creación |
| updatedAt | timestamp | Fecha de última actualización |

#### Endpoints API

| Método | Ruta | Descripción | Roles |
|--------|------|-------------|-------|
| POST | `/clients` | Crear cliente | Admin, Comercial |
| GET | `/clients` | Listar clientes (paginado) | Todos |
| GET | `/clients/:id` | Obtener cliente por ID | Todos |
| GET | `/clients/check-rut/:rut` | Verificar RUT duplicado | Admin, Comercial |
| PUT | `/clients/:id` | Actualizar cliente | Admin, Comercial (solo propios) |
| DELETE | `/clients/:id` | Desactivar cliente (soft delete) | Admin |

#### Reglas de Negocio

1. **Validación de RUT:**
   - Formato chileno estricto (7-8 dígitos + guion + dígito verificador)
   - Validación de dígito verificador mediante algoritmo módulo 11
   - Almacenamiento sin puntos para facilitar búsquedas

2. **Control de Duplicados:**
   - RUT único en toda la base de datos
   - Verificación antes de crear o actualizar

3. **Permisos por Rol:**
   - **Administrador:** CRUD completo sobre todos los clientes
   - **Comercial:** Crear clientes y editar solo los que él creó
   - **Otros roles:** Solo lectura

4. **Soft Delete:**
   - DELETE cambia estado a 'inactivo', no elimina físicamente
   - Clientes bloqueados no pueden usarse en nuevas cotizaciones

5. **Auditoría:**
   - Registro automático de quién creó (`creadoPor`)
   - Registro automático de quién actualizó (`actualizadoPor`)
   - Timestamps automáticos de creación y actualización

---

### Frontend (Angular)

#### Estructura de Archivos
```
frontend/src/app/features/clientes/
├── services/
│   └── clients.service.ts                # Servicio HTTP
├── components/
│   ├── client-list/
│   │   └── client-list.component.ts      # Lista de clientes
│   └── client-form/
│       └── client-form.component.ts      # Formulario reutilizable
└── pages/
    ├── client-create/
    │   └── client-create.component.ts    # Página de creación
    └── client-edit/
        └── client-edit.component.ts      # Página de edición
```

#### Componentes

**1. ClientListComponent**
- Tabla minimalista con columnas: RUT, Nombre Fantasía, Razón Social, Contacto, Estado, Acciones
- Búsqueda en tiempo real por nombre, RUT o razón social
- Paginación automática
- Formato visual de RUT con puntos (usando `RutFormatPipe`)
- Botones de acción según permisos del usuario

**2. ClientFormComponent**
- Formulario reactivo reutilizable
- Validaciones en tiempo real
- Secciones organizadas: Identificación, Ubicación, Contacto
- Deshabilitación de RUT en modo edición
- Mensajes de error descriptivos

**3. ClientCreateComponent**
- Página wrapper para creación
- Manejo de errores de duplicados
- Redirección automática tras éxito

**4. ClientEditComponent**
- Página wrapper para edición
- Carga de datos existentes
- Validación de permisos (403 si no es creador ni admin)
- Manejo de errores de permisos

#### Rutas

```typescript
{
    path: 'clientes',
    component: ClientListComponent,
    canActivate: [AuthGuard],
    data: { roles: ['administrador', 'comercial'] }
},
{
    path: 'clientes/crear',
    component: ClientCreateComponent,
    canActivate: [AuthGuard],
    data: { roles: ['administrador', 'comercial'] }
},
{
    path: 'clientes/editar/:id',
    component: ClientEditComponent,
    canActivate: [AuthGuard],
    data: { roles: ['administrador', 'comercial'] }
}
```

---

## 🚀 Guía de Uso

### Para Administradores

1. **Crear Cliente:**
   - Ir a "Clientes" en el sidebar
   - Click en "Nuevo Cliente"
   - Completar formulario (RUT, Nombre Fantasía y Razón Social son obligatorios)
   - Guardar

2. **Editar Cliente:**
   - En la lista, click en ✏️ junto al cliente
   - Modificar campos (RUT no editable)
   - Guardar cambios

3. **Desactivar Cliente:**
   - En la lista, click en 🚫
   - Confirmar acción
   - El cliente pasa a estado "inactivo"

### Para Comerciales

1. **Crear Cliente:**
   - Mismo proceso que administrador
   - Solo podrás editar clientes que tú creaste

2. **Editar Cliente:**
   - Solo puedes editar clientes creados por ti
   - Si intentas editar un cliente de otro usuario, recibirás error 403

---

## 🔒 Seguridad

### Backend
- Todos los endpoints protegidos con `JwtAuthGuard`
- Validación de roles en cada operación
- Sanitización de inputs mediante DTOs con `class-validator`
- Prevención de SQL injection mediante TypeORM

### Frontend
- Rutas protegidas con `AuthGuard`
- Validación de roles en `data.roles`
- Ocultación de botones según permisos del usuario
- Interceptor HTTP para agregar token automáticamente

---

## 📊 Flujo de Datos

### Creación de Cliente
```
1. Usuario completa formulario
2. Frontend valida campos requeridos
3. POST /clients con datos + token JWT
4. Backend valida RUT
5. Backend verifica duplicados
6. Backend crea registro con auditoría
7. Respuesta 201 Created
8. Redirección a lista
```

### Edición de Cliente
```
1. Usuario click en editar
2. GET /clients/:id para cargar datos
3. Frontend valida permisos (creador o admin)
4. Usuario modifica campos
5. PUT /clients/:id con cambios
6. Backend valida permisos
7. Backend actualiza registro + auditoría
8. Respuesta 200 OK
9. Redirección a lista
```

---

## 🧪 Testing

### Casos de Prueba Recomendados

**Backend:**
1. Crear cliente con RUT válido → Success
2. Crear cliente con RUT inválido → 400 Bad Request
3. Crear cliente con RUT duplicado → 409 Conflict
4. Comercial edita cliente propio → Success
5. Comercial edita cliente ajeno → 403 Forbidden
6. Admin edita cualquier cliente → Success
7. Búsqueda con paginación → Resultados correctos

**Frontend:**
1. Formulario valida campos requeridos
2. RUT se formatea con puntos en tabla
3. Botones se ocultan según rol
4. Búsqueda filtra en tiempo real
5. Paginación funciona correctamente
6. Mensajes de error se muestran apropiadamente

---

## 🐛 Troubleshooting

### Error: "RUT inválido"
- Verificar formato: 12345678-9 (sin puntos)
- Validar dígito verificador

### Error: "Ya existe un cliente con este RUT"
- Buscar cliente existente en la lista
- Verificar si está inactivo (puede reactivarse)

### Error 403: "No tienes permisos"
- Verificar que eres el creador del cliente o admin
- Revisar token JWT válido

### Error: No se cargan los clientes
- Verificar conexión a backend
- Revisar console del navegador
- Verificar token en localStorage

---

## 📝 Notas Adicionales

- Los RUTs se almacenan sin puntos en BD para facilitar búsquedas
- El pipe `RutFormatPipe` formatea visualmente con puntos
- La paginación por defecto es de 10 items
- El estado "bloqueado" previene uso en cotizaciones (implementar en módulo cotizaciones)
- La auditoría permite rastrear cambios históricos

---

## 🔄 Próximas Mejoras

1. Historial de cambios por cliente
2. Exportación a Excel/PDF
3. Importación masiva desde CSV
4. Dashboard de clientes con estadísticas
5. Integración con módulo de cotizaciones
6. Notificaciones por email al crear cliente
7. Validación de email corporativo
8. Geolocalización de direcciones

---

**Desarrollado por:** Sistema de Cotizaciones Grúas Torre  
**Versión:** 1.0.0  
**Fecha:** Diciembre 2025
