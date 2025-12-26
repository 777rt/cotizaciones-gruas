# 🎨 Diagrama de Arquitectura Backend 2025

## 📐 Arquitectura Vertical Slices

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CLIENTE (Frontend Angular)                       │
│                    http://localhost:4200                                 │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             │ HTTP/REST
                             │ JSON
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         BACKEND (NestJS)                                 │
│                    http://localhost:3000/api/v1                          │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    CAPAS DE SEGURIDAD                            │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │   │
│  │  │  Helmet  │ │   CORS   │ │  Rate    │ │    Validation    │  │   │
│  │  │          │ │ Whitelist│ │ Limiting │ │   Pipe Estricto  │  │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                  CAPAS DE OBSERVABILIDAD                         │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐   │   │
│  │  │   Global     │ │   Logging    │ │   Correlation ID     │   │   │
│  │  │  Exception   │ │ Interceptor  │ │    Middleware        │   │   │
│  │  │   Filter     │ │  (JSON logs) │ │   (Trazabilidad)     │   │   │
│  │  └──────────────┘ └──────────────┘ └──────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                   DOCUMENTACIÓN AUTOMÁTICA                       │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  Swagger/OpenAPI - http://localhost:3000/api/docs        │  │   │
│  │  │  • Documentación interactiva                              │  │   │
│  │  │  • Pruebas de endpoints                                   │  │   │
│  │  │  • Generación de clientes                                 │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    DOMINIOS (Vertical Slices)                    │   │
│  │                                                                   │   │
│  │  ┌────────────────────────────────────────────────────────────┐ │   │
│  │  │  USERS (✅ Implementado)                                   │ │   │
│  │  │  ┌──────────────────────────────────────────────────────┐ │ │   │
│  │  │  │  APPLICATION LAYER                                    │ │ │   │
│  │  │  │  • UsersController (REST endpoints)                   │ │ │   │
│  │  │  │  • DTOs (CreateUser, UpdateUser, UserResponse)        │ │ │   │
│  │  │  │  • Validaciones con class-validator                   │ │ │   │
│  │  │  └──────────────────────────────────────────────────────┘ │ │   │
│  │  │  ┌──────────────────────────────────────────────────────┐ │ │   │
│  │  │  │  DOMAIN LAYER                                         │ │ │   │
│  │  │  │  • UsersService (Lógica de negocio)                   │ │ │   │
│  │  │  │  • PasswordValidationService                          │ │ │   │
│  │  │  │  • PasswordResetService                               │ │ │   │
│  │  │  └──────────────────────────────────────────────────────┘ │ │   │
│  │  │  ┌──────────────────────────────────────────────────────┐ │ │   │
│  │  │  │  INFRASTRUCTURE LAYER                                 │ │ │   │
│  │  │  │  • User Entity (TypeORM)                              │ │ │   │
│  │  │  │  • UsersRepository (Acceso a datos)                   │ │ │   │
│  │  │  └──────────────────────────────────────────────────────┘ │ │   │
│  │  └────────────────────────────────────────────────────────────┘ │   │
│  │                                                                   │   │
│  │  ┌────────────────────────────────────────────────────────────┐ │   │
│  │  │  EQUIPOS (⏳ Pendiente migración)                          │ │   │
│  │  │  • Application / Domain / Infrastructure                   │ │   │
│  │  └────────────────────────────────────────────────────────────┘ │   │
│  │                                                                   │   │
│  │  ┌────────────────────────────────────────────────────────────┐ │   │
│  │  │  COTIZACIONES (⏳ Pendiente migración)                     │ │   │
│  │  │  • Application / Domain / Infrastructure                   │ │   │
│  │  └────────────────────────────────────────────────────────────┘ │   │
│  │                                                                   │   │
│  │  ┌────────────────────────────────────────────────────────────┐ │   │
│  │  │  CLIENTES (⏳ Pendiente migración)                         │ │   │
│  │  │  • Application / Domain / Infrastructure                   │ │   │
│  │  └────────────────────────────────────────────────────────────┘ │   │
│  │                                                                   │   │
│  │  └── ... otros dominios (Logistics, Comisiones, etc.)           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    SHARED (Código Compartido)                    │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  COMMON                                                   │  │   │
│  │  │  • Filters (GlobalExceptionFilter)                        │  │   │
│  │  │  • Interceptors (LoggingInterceptor)                      │  │   │
│  │  │  • Middleware (CorrelationIdMiddleware)                   │  │   │
│  │  │  • Guards (JwtAuthGuard, RolesGuard)                      │  │   │
│  │  │  • Decorators (Custom decorators)                         │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  CONTRACTS (Compartidos con Frontend)                    │  │   │
│  │  │  • UserContract                                           │  │   │
│  │  │  • EquipoContract                                         │  │   │
│  │  │  • CotizacionContract                                     │  │   │
│  │  │  • ... (sincronizados automáticamente)                    │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  │  ┌──────────────────────────────────────────────────────────┐  │   │
│  │  │  CONFIG                                                   │  │   │
│  │  │  • Database config                                        │  │   │
│  │  │  • JWT config                                             │  │   │
│  │  │  • App config                                             │  │   │
│  │  └──────────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             │ TypeORM
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         BASE DE DATOS (MySQL)                            │
│                                                                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ usuarios │  │ equipos  │  │cotizacio-│  │ clientes │               │
│  │          │  │          │  │   nes    │  │          │               │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘               │
│                                                                           │
│  └── ... otras tablas (comisiones, logs, etc.)                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Flujo de una Request

```
1. Cliente envía request
   ↓
2. CORS Middleware valida origen
   ↓
3. Correlation ID Middleware genera/extrae ID
   ↓
4. Helmet agrega headers de seguridad
   ↓
5. Rate Limiting verifica límites
   ↓
6. Logging Interceptor registra inicio
   ↓
7. Validation Pipe valida DTO
   ↓
8. Controller recibe request
   ↓
9. Service ejecuta lógica de negocio
   ↓
10. Repository accede a base de datos
    ↓
11. Service transforma a DTO de respuesta
    ↓
12. Controller retorna respuesta
    ↓
13. Logging Interceptor registra fin (con duration)
    ↓
14. Global Exception Filter (si hay error)
    ↓
15. Response enviada al cliente
```

---

## 📦 Estructura de un Dominio (Vertical Slice)

```
domains/users/
│
├── users.module.ts                    # Módulo NestJS
│
├── application/                       # CAPA DE APLICACIÓN
│   ├── controllers/                   # Puntos de entrada HTTP
│   │   └── users.controller.ts        # REST endpoints
│   └── dto/                           # Data Transfer Objects
│       ├── create-user.dto.ts         # Input: Crear
│       ├── update-user.dto.ts         # Input: Actualizar
│       ├── user-response.dto.ts       # Output: Respuesta
│       └── change-password.dto.ts     # Input: Cambiar password
│
├── domain/                            # CAPA DE DOMINIO
│   ├── services/                      # Lógica de negocio
│   │   ├── users.service.ts           # Servicio principal
│   │   ├── password-validation.service.ts
│   │   └── password-reset.service.ts
│   └── interfaces/                    # Interfaces de dominio
│       └── user.interface.ts
│
└── infrastructure/                    # CAPA DE INFRAESTRUCTURA
    ├── entities/                      # Mapeo a base de datos
    │   └── user.entity.ts             # Entidad TypeORM
    ├── repositories/                  # Acceso a datos
    │   └── users.repository.ts        # Repositorio
    └── adapters/                      # Adaptadores externos
        └── email.adapter.ts           # Envío de emails
```

---

## 🔐 Capas de Seguridad

```
┌─────────────────────────────────────────────────────────────┐
│                    REQUEST ENTRANTE                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  1. HELMET                                                   │
│     • X-Frame-Options: DENY                                  │
│     • X-Content-Type-Options: nosniff                        │
│     • X-XSS-Protection: 1; mode=block                        │
│     • Strict-Transport-Security                              │
└────────────────────────┬────────────────────────────────────┘
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  2. CORS WHITELIST                                           │
│     • Valida origen contra lista permitida                   │
│     • Rechaza orígenes no autorizados                        │
│     • Configurable desde .env                                │
└────────────────────────┬────────────────────────────────────┘
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  3. RATE LIMITING                                            │
│     • 100 requests por minuto (configurable)                 │
│     • Protección contra fuerza bruta                         │
│     • Protección contra DDoS                                 │
└────────────────────────┬────────────────────────────────────┘
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  4. VALIDATION PIPE                                          │
│     • whitelist: true (elimina campos no definidos)          │
│     • forbidNonWhitelisted: true (rechaza extras)            │
│     • transform: true (convierte tipos)                      │
│     • Validaciones con class-validator                       │
└────────────────────────┬────────────────────────────────────┘
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  5. JWT AUTHENTICATION (Guards)                              │
│     • Valida token JWT                                       │
│     • Extrae usuario del token                               │
│     • Verifica expiración                                    │
└────────────────────────┬────────────────────────────────────┘
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  6. AUTHORIZATION (Roles Guard)                              │
│     • Verifica permisos del usuario                          │
│     • Valida roles requeridos                                │
│     • Rechaza acceso no autorizado                           │
└────────────────────────┬────────────────────────────────────┘
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    CONTROLLER                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Observabilidad y Logging

```
┌─────────────────────────────────────────────────────────────┐
│  REQUEST                                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  CORRELATION ID MIDDLEWARE                                   │
│  • Genera ID único: "1735234567890-abc123def"                │
│  • Agrega a request.correlationId                            │
│  • Agrega a response header: X-Correlation-ID                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  LOGGING INTERCEPTOR                                         │
│  • Registra inicio de request                                │
│  • Captura: método, URL, headers, IP                         │
│  • Inicia timer                                              │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  CONTROLLER + SERVICE                                        │
│  • Ejecuta lógica de negocio                                 │
│  • Puede loggear eventos específicos                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  LOGGING INTERCEPTOR (FIN)                                   │
│  • Registra fin de request                                   │
│  • Calcula duration                                          │
│  • Log en formato JSON:                                      │
│    {                                                         │
│      "timestamp": "2025-12-26T16:00:00Z",                    │
│      "correlationId": "1735234567890-abc123def",             │
│      "method": "POST",                                       │
│      "url": "/api/v1/users",                                 │
│      "statusCode": 201,                                      │
│      "duration": "45ms",                                     │
│      "userAgent": "Mozilla/5.0...",                          │
│      "ip": "::1"                                             │
│    }                                                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼ (si hay error)
┌─────────────────────────────────────────────────────────────┐
│  GLOBAL EXCEPTION FILTER                                     │
│  • Captura excepción                                         │
│  • Loggea error con stack trace                              │
│  • Retorna respuesta JSON estandarizada:                     │
│    {                                                         │
│      "statusCode": 400,                                      │
│      "message": "Validation failed",                         │
│      "errors": [...],                                        │
│      "timestamp": "2025-12-26T16:00:00Z",                    │
│      "path": "/api/v1/users",                                │
│      "method": "POST",                                       │
│      "correlationId": "1735234567890-abc123def"              │
│    }                                                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Sincronización Frontend-Backend

```
┌─────────────────────────────────────────────────────────────┐
│  BACKEND                                                     │
│  backend/src/shared/contracts/                               │
│  ├── users/                                                  │
│  │   └── user.contract.ts                                    │
│  ├── equipos/                                                │
│  │   └── equipo.contract.ts                                  │
│  └── index.ts                                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ npm run sync-contracts
                         │ (scripts/sync-contracts.ts)
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND                                                    │
│  frontend/src/app/shared/contracts/                          │
│  ├── users/                                                  │
│  │   └── user.contract.ts       ← Copiado automáticamente    │
│  ├── equipos/                                                │
│  │   └── equipo.contract.ts     ← Copiado automáticamente    │
│  └── index.ts                   ← Copiado automáticamente    │
└─────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  USO EN FRONTEND                                             │
│                                                              │
│  import { UserContract } from '@shared/contracts';           │
│                                                              │
│  export class UsersService {                                 │
│    getUsers(): Observable<UserContract[]> {                  │
│      return this.http.get<UserContract[]>('/api/v1/users'); │
│    }                                                         │
│  }                                                           │
│                                                              │
│  ✅ Type-safety garantizado                                  │
│  ✅ Autocompletado en IDE                                    │
│  ✅ Errores de compilación si cambia el contrato             │
└─────────────────────────────────────────────────────────────┘
```

---

**Autor**: Arquitecto de Software Backend Senior  
**Fecha**: 2025-12-26  
**Versión**: 1.0.0
