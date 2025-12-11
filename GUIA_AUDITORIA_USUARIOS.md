# 📊 Sistema de Seguimiento y Auditoría de Usuarios

## Descripción General

El sistema de auditoría implementado proporciona un seguimiento completo y detallado de todas las acciones realizadas por los usuarios en el sistema. Este módulo cumple con los requisitos de seguridad y auditoría empresarial, permitiendo rastrear:

- ✅ **Logs de acceso**: Inicios y cierres de sesión
- ✅ **Cambios en perfiles**: Modificaciones de datos de usuario
- ✅ **Cambios de roles y estados**: Seguimiento de permisos
- ✅ **Operaciones CRUD**: Crear, leer, actualizar, eliminar
- ✅ **Intentos fallidos**: Accesos denegados y errores
- ✅ **Información de contexto**: IP, user agent, metadatos

---

## 🏗️ Arquitectura

### Entidades

#### `ActivityLog`
Entidad principal que almacena todos los registros de auditoría.

**Campos principales:**
- `id`: Identificador único
- `usuarioId`: ID del usuario que realizó la acción
- `tipoAccion`: Tipo de acción (enum: login, logout, crear, actualizar, etc.)
- `accion`: Descripción de la acción
- `modulo`: Módulo del sistema afectado (usuarios, clientes, equipos, etc.)
- `detalles`: Información adicional
- `recursoId`: ID del recurso afectado
- `recursoTipo`: Tipo de recurso (User, Client, Equipment, etc.)
- `datosAnteriores`: Estado anterior del recurso (JSON)
- `datosNuevos`: Estado nuevo del recurso (JSON)
- `ipAddress`: Dirección IP del usuario
- `userAgent`: Navegador/cliente utilizado
- `metadata`: Metadatos adicionales (JSON)
- `exitoso`: Si la operación fue exitosa
- `mensajeError`: Mensaje de error si falló
- `fecha`: Timestamp de la acción

**Enums:**

```typescript
enum TipoAccion {
  LOGIN = 'login',
  LOGOUT = 'logout',
  CREAR = 'crear',
  ACTUALIZAR = 'actualizar',
  ELIMINAR = 'eliminar',
  LEER = 'leer',
  CAMBIO_ROL = 'cambio_rol',
  CAMBIO_ESTADO = 'cambio_estado',
  RESET_PASSWORD = 'reset_password',
  CAMBIO_PERFIL = 'cambio_perfil',
  ACCESO_DENEGADO = 'acceso_denegado',
  ERROR = 'error'
}

enum ModuloSistema {
  USUARIOS = 'usuarios',
  CLIENTES = 'clientes',
  EQUIPOS = 'equipos',
  COTIZACIONES = 'cotizaciones',
  PROYECTOS = 'proyectos',
  NOTIFICACIONES = 'notificaciones',
  AUTENTICACION = 'autenticacion',
  SISTEMA = 'sistema'
}
```

---

## 🔧 Instalación y Configuración

### 1. Ejecutar Migración de Base de Datos

```bash
cd backend
node migrate_activity_logs.js
```

Este script:
- Crea la tabla `activity_logs` si no existe
- Agrega las nuevas columnas de auditoría
- Crea índices para optimizar consultas
- Es idempotente (se puede ejecutar múltiples veces)

### 2. Verificar Módulos

El módulo `ActivityLogsModule` ya está configurado como `@Global()`, lo que permite su uso en toda la aplicación sin necesidad de importarlo explícitamente.

---

## 📡 API Endpoints

### 1. Logs Recientes
```http
GET /api/v1/activity-logs/recent?limit=20
```

**Respuesta:**
```json
[
  {
    "id": 1,
    "usuarioId": 5,
    "tipoAccion": "login",
    "accion": "Inicio de sesión",
    "modulo": "autenticacion",
    "ipAddress": "192.168.1.100",
    "fecha": "2025-12-11T14:30:00.000Z",
    "usuario": {
      "id": 5,
      "nombre": "Juan",
      "apellido": "Pérez",
      "email": "juan@example.com"
    }
  }
]
```

### 2. Consulta de Auditoría con Filtros
```http
GET /api/v1/activity-logs/audit?usuarioId=5&tipoAccion=cambio_rol&fechaInicio=2025-12-01&limit=50
```

**Query Parameters:**
- `usuarioId`: Filtrar por usuario
- `tipoAccion`: Filtrar por tipo de acción
- `modulo`: Filtrar por módulo
- `fechaInicio`: Fecha de inicio (ISO 8601)
- `fechaFin`: Fecha de fin (ISO 8601)
- `recursoTipo`: Tipo de recurso
- `exitoso`: true/false
- `limit`: Límite de resultados (default: 50)
- `offset`: Offset para paginación

**Respuesta:**
```json
{
  "logs": [...],
  "total": 150
}
```

### 3. Logs de Acceso (Login/Logout)
```http
GET /api/v1/activity-logs/access?usuarioId=5&tipoAccion=login&limit=20
```

### 4. Historial de Usuario
```http
GET /api/v1/activity-logs/user/5?limit=50
```

Obtiene todas las acciones realizadas por un usuario específico.

### 5. Estadísticas de Actividad de Usuario
```http
GET /api/v1/activity-logs/user/5/stats?dias=30
```

**Respuesta:**
```json
{
  "totalAcciones": 245,
  "porTipoAccion": {
    "login": 30,
    "actualizar": 45,
    "crear": 20,
    "leer": 150
  },
  "porModulo": {
    "usuarios": 50,
    "clientes": 80,
    "equipos": 115
  },
  "actividadPorDia": {
    "2025-12-01": 15,
    "2025-12-02": 22,
    "2025-12-03": 18
  },
  "ultimaActividad": "2025-12-11T14:30:00.000Z"
}
```

### 6. Historial de Recurso
```http
GET /api/v1/activity-logs/resource/User/5
```

Obtiene el historial completo de cambios de un recurso específico.

### 7. Estadísticas del Sistema
```http
GET /api/v1/activity-logs/stats/system?dias=30
```

**Respuesta:**
```json
{
  "periodo": "30 días",
  "usuariosActivos": 45,
  "totalAcciones": 3250,
  "accionesExitosas": 3180,
  "accionesFallidas": 70,
  "tasaExito": "97.85",
  "topUsuarios": [
    { "usuarioId": 5, "acciones": 245 },
    { "usuarioId": 8, "acciones": 198 }
  ]
}
```

---

## 💻 Uso en Código

### Logging Automático en Módulo de Usuarios

El sistema ya está integrado en el módulo de usuarios y registra automáticamente:

#### Creación de Usuario
```typescript
// Se registra automáticamente con:
// - Tipo: CREAR
// - Módulo: USUARIOS
// - Datos nuevos del usuario
// - IP del actor
```

#### Actualización de Perfil
```typescript
// Se registra automáticamente:
// - Cambios detectados automáticamente
// - Datos anteriores y nuevos
// - Si hay cambio de rol, se registra adicionalmente
```

#### Cambio de Estado
```typescript
// Se registra:
// - Estado anterior y nuevo
// - Usuario que realizó el cambio
// - IP de origen
```

#### Reset de Contraseña
```typescript
// Se registra sin exponer la contraseña
```

### Logging Manual en Otros Módulos

Para agregar auditoría en otros módulos:

```typescript
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { TipoAccion, ModuloSistema } from '../activity-logs/activity-log.entity';

@Injectable()
export class MiServicio {
  constructor(
    private readonly activityLogsService: ActivityLogsService
  ) {}

  async miMetodo(usuarioId: number, data: any, ipAddress?: string) {
    // ... lógica del método ...

    // Registrar acción
    await this.activityLogsService.logAction({
      usuarioId,
      tipoAccion: TipoAccion.CREAR,
      accion: 'Creación de recurso',
      modulo: ModuloSistema.CLIENTES,
      recursoId: nuevoRecurso.id,
      recursoTipo: 'Client',
      detalles: 'Cliente creado exitosamente',
      ipAddress,
      datosNuevos: { nombre: nuevoRecurso.nombre }
    });
  }
}
```

### Logging de Autenticación

El sistema ya registra automáticamente:

#### Login Exitoso
```typescript
// Registra:
// - Usuario que inició sesión
// - IP y user agent
// - Timestamp
```

#### Login Fallido
```typescript
// Registra:
// - Email intentado
// - Razón del fallo
// - IP de origen
// - Sin exponer información sensible
```

#### Logout
```http
POST /api/v1/auth/logout
Authorization: Bearer <token>
```

---

## 📊 Casos de Uso

### 1. Auditoría de Seguridad

**Detectar intentos de acceso no autorizado:**
```http
GET /api/v1/activity-logs/audit?tipoAccion=acceso_denegado&exitoso=false&limit=100
```

**Ver todos los cambios de rol en el último mes:**
```http
GET /api/v1/activity-logs/audit?tipoAccion=cambio_rol&fechaInicio=2025-11-11
```

### 2. Análisis de Actividad de Usuario

**Obtener todas las acciones de un usuario sospechoso:**
```http
GET /api/v1/activity-logs/user/15?limit=200
```

**Ver estadísticas de actividad:**
```http
GET /api/v1/activity-logs/user/15/stats?dias=90
```

### 3. Seguimiento de Cambios en Recursos

**Ver historial completo de un usuario específico:**
```http
GET /api/v1/activity-logs/resource/User/25
```

Esto muestra:
- Quién creó el usuario
- Todos los cambios realizados
- Cambios de rol
- Cambios de estado
- Resets de contraseña

### 4. Reportes de Cumplimiento

**Generar reporte de actividad del sistema:**
```http
GET /api/v1/activity-logs/stats/system?dias=365
```

**Exportar logs de acceso para auditoría:**
```http
GET /api/v1/activity-logs/access?fechaInicio=2025-01-01&fechaFin=2025-12-31&limit=10000
```

---

## 🔒 Seguridad y Privacidad

### Datos Sensibles

El sistema **NO registra**:
- ❌ Contraseñas (ni en texto plano ni hasheadas)
- ❌ Tokens de autenticación
- ❌ Información de tarjetas de crédito

### Datos Registrados

El sistema **SÍ registra**:
- ✅ Cambios en campos no sensibles
- ✅ IPs de origen (para detección de fraude)
- ✅ User agents (para análisis de dispositivos)
- ✅ Timestamps precisos
- ✅ Resultado de operaciones (éxito/fallo)

### Retención de Datos

Se recomienda implementar una política de retención:
- Logs de acceso: 1 año
- Logs de cambios: 2 años
- Logs de seguridad: 3 años

---

## 📈 Mejores Prácticas

### 1. Logging Consistente

Siempre incluir:
- `usuarioId` cuando esté disponible
- `ipAddress` en operaciones sensibles
- `datosAnteriores` y `datosNuevos` en actualizaciones
- `detalles` descriptivos

### 2. Granularidad Apropiada

- **No** registrar cada lectura de datos
- **Sí** registrar todas las escrituras (crear, actualizar, eliminar)
- **Sí** registrar todos los accesos (login, logout)
- **Sí** registrar cambios de permisos

### 3. Performance

- Los índices están optimizados para consultas por:
  - Usuario + Fecha
  - Tipo de Acción + Fecha
  - Módulo + Fecha
- Usar paginación en consultas grandes
- Considerar archivado de logs antiguos

### 4. Monitoreo

Configurar alertas para:
- Múltiples intentos de login fallidos
- Cambios de rol no autorizados
- Accesos desde IPs sospechosas
- Eliminaciones masivas de datos

---

## 🧪 Testing

### Probar el Sistema

1. **Login exitoso:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```

2. **Ver logs recientes:**
```bash
curl http://localhost:3000/api/v1/activity-logs/recent?limit=5 \
  -H "Authorization: Bearer <token>"
```

3. **Actualizar usuario (genera log):**
```bash
curl -X PUT http://localhost:3000/api/v1/users/5 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Nuevo Nombre"}'
```

4. **Ver historial del usuario modificado:**
```bash
curl http://localhost:3000/api/v1/activity-logs/resource/User/5 \
  -H "Authorization: Bearer <token>"
```

---

## 🚀 Próximos Pasos

### Extensiones Recomendadas

1. **Dashboard de Auditoría en Frontend**
   - Visualización de logs en tiempo real
   - Gráficos de actividad
   - Filtros avanzados

2. **Exportación de Reportes**
   - PDF
   - Excel
   - CSV

3. **Alertas Automáticas**
   - Email cuando se detecten patrones sospechosos
   - Notificaciones push para administradores

4. **Integración con SIEM**
   - Exportar logs a sistemas de seguridad empresarial
   - Formato compatible con Splunk, ELK, etc.

---

## 📞 Soporte

Para preguntas o problemas:
1. Revisar esta documentación
2. Verificar los logs del servidor
3. Consultar el código fuente en `backend/src/modules/activity-logs/`

---

## 📝 Changelog

### v1.0.0 (2025-12-11)
- ✨ Implementación inicial del sistema de auditoría
- ✅ Logging automático en módulo de usuarios
- ✅ Logging de autenticación (login/logout)
- ✅ API completa de consultas
- ✅ Estadísticas y reportes
- ✅ Migración de base de datos
- ✅ Documentación completa
