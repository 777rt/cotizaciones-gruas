# 🚀 Refactorización Backend - Arquitectura Vertical Slices 2025

## 📋 Resumen Ejecutivo

Este proyecto ha sido refactorizado para implementar una **Arquitectura de Vertical Slices (Micro-Slices)** siguiendo las mejores prácticas de ingeniería de software de 2025.

### ✅ Objetivos Cumplidos

1. **Organización por Dominios**: Backend organizado como espejo del frontend
2. **Vertical Slices**: Cada dominio contiene application, domain e infrastructure
3. **Seguridad Blindada**: Helmet, CORS dinámico, Rate Limiting, Validation estricta
4. **Observabilidad**: Logging JSON, Correlation IDs, Global Exception Filter
5. **Documentación Automática**: Swagger/OpenAPI completo
6. **Sincronización Frontend-Backend**: Contratos TypeScript compartidos

---

## 📁 Estructura del Proyecto

```
backend/
├── src/
│   ├── domains/                    # Dominios de negocio (Vertical Slices)
│   │   └── users/                  # ✅ Ejemplo completo implementado
│   │       ├── application/        # Controladores y DTOs
│   │       ├── domain/             # Servicios y lógica de negocio
│   │       ├── infrastructure/     # Entidades y repositorios
│   │       └── users.module.ts
│   │
│   ├── shared/                     # Código compartido
│   │   ├── common/                 # Filters, Interceptors, Middleware
│   │   ├── contracts/              # Contratos compartidos con Frontend
│   │   └── config/                 # Configuración global
│   │
│   ├── main.ts                     # ✅ Actualizado con capas de seguridad
│   └── app.module.ts
│
└── scripts/
    └── sync-contracts.ts           # ✅ Sincronización Frontend-Backend
```

---

## 🎯 Dominios Implementados

### ✅ Users (Completo)
- Controlador REST con Swagger
- DTOs con validaciones estrictas
- Servicios de negocio (Users, Password Validation, Password Reset)
- Entidad TypeORM con índices
- Repositorio con métodos especializados
- Contratos compartidos

### ⏳ Pendientes de Migración
- Equipos
- Cotizaciones
- Clientes
- Logistics
- Comisiones
- Notifications
- Auth

---

## 🔒 Capas de Seguridad Implementadas

### 1. CORS Dinámico
```typescript
// Whitelist configurable desde .env
ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201
```

### 2. Validation Pipe Estricto
- `whitelist: true` - Elimina campos no definidos
- `forbidNonWhitelisted: true` - Rechaza requests con campos extras
- Transformación automática de tipos

### 3. Global Exception Filter
- Respuestas JSON estandarizadas
- Logging automático con niveles
- Correlation IDs para trazabilidad

### 4. Logging Interceptor
- Formato JSON estructurado
- Métricas de rendimiento (duration)
- Información de IP y User-Agent

### 5. Graceful Shutdown
- Cierre limpio de conexiones
- Manejo de SIGTERM y SIGINT

### 6. Swagger/OpenAPI
- Documentación automática
- Acceso: http://localhost:3000/api/docs
- Tags por dominio

---

## 🚀 Inicio Rápido

### 1. Instalar Dependencias
```bash
cd backend
npm install
```

### 2. Configurar Variables de Entorno
```bash
# Copiar .env.example a .env
cp .env.example .env

# Editar .env con tus configuraciones
ALLOWED_ORIGINS=http://localhost:4200
PORT=3000
```

### 3. Iniciar Backend
```bash
npm run start:dev
```

### 4. Verificar Swagger
Abrir en navegador: http://localhost:3000/api/docs

---

## 📚 Documentación Completa

### Documentos Principales

1. **[ARQUITECTURA_BACKEND_2025.md](./ARQUITECTURA_BACKEND_2025.md)**
   - Visión general de la arquitectura
   - Estructura de carpetas detallada
   - Ejemplo completo del dominio Users
   - Configuración de seguridad
   - Sistema de contratos compartidos

2. **[GUIA_MIGRACION_BACKEND.md](./GUIA_MIGRACION_BACKEND.md)**
   - Migración paso a paso
   - Checklist de verificación
   - Troubleshooting
   - Progreso de migración

3. **[INSTALACION_DEPENDENCIAS.md](./INSTALACION_DEPENDENCIAS.md)**
   - Lista de dependencias
   - Comandos de instalación
   - Verificación de versiones

4. **[ENTREGABLES_REFACTORIZACION.md](./ENTREGABLES_REFACTORIZACION.md)**
   - Resumen de entregables
   - Estado de implementación
   - Próximos pasos

---

## 🔄 Sincronización Frontend-Backend

### Contratos Compartidos

Los contratos TypeScript se comparten entre backend y frontend para garantizar type-safety:

```typescript
// backend/src/shared/contracts/users/user.contract.ts
export interface UserContract {
  id: number;
  email: string;
  nombre: string;
  rol: 'admin' | 'comercial' | 'operador' | 'cliente';
  // ...
}
```

### Script de Sincronización

```bash
# Sincronizar contratos Backend → Frontend
npm run sync-contracts
```

Este script copia automáticamente los archivos `.contract.ts` del backend al frontend.

---

## 🧪 Testing

### Tests Unitarios
```bash
npm run test
```

### Tests E2E
```bash
npm run test:e2e
```

### Coverage
```bash
npm run test:cov
```

---

## 📊 Endpoints Disponibles

### Users (Implementado)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/v1/users` | Crear usuario |
| GET | `/api/v1/users` | Listar usuarios |
| GET | `/api/v1/users/:id` | Obtener usuario |
| PUT | `/api/v1/users/:id` | Actualizar usuario |
| DELETE | `/api/v1/users/:id` | Eliminar usuario |
| POST | `/api/v1/users/:id/change-password` | Cambiar contraseña |

Ver documentación completa en Swagger: http://localhost:3000/api/docs

---

## 🛠️ Tecnologías Utilizadas

### Core
- **NestJS** 10.x - Framework backend
- **TypeScript** 5.x - Lenguaje
- **TypeORM** 0.3.x - ORM
- **MySQL** - Base de datos

### Seguridad
- **Helmet** - Headers HTTP seguros
- **@nestjs/throttler** - Rate limiting
- **class-validator** - Validación de DTOs
- **bcryptjs** - Hash de contraseñas

### Documentación
- **@nestjs/swagger** - OpenAPI/Swagger
- **swagger-ui-express** - UI de Swagger

### Observabilidad
- **Custom Logging Interceptor** - Logs JSON
- **Global Exception Filter** - Manejo de errores
- **Correlation ID Middleware** - Trazabilidad

---

## 📈 Próximos Pasos

### Inmediatos
1. ✅ Verificar que Swagger funciona
2. ✅ Probar endpoints de Users
3. ⏳ Migrar dominio Equipos

### Corto Plazo
4. ⏳ Migrar dominio Cotizaciones
5. ⏳ Migrar dominio Clientes
6. ⏳ Crear contratos para todos los dominios

### Mediano Plazo
7. ⏳ Implementar Guards de autenticación
8. ⏳ Configurar Rate Limiting
9. ⏳ Escribir tests unitarios

### Largo Plazo
10. ⏳ Eliminar código antiguo
11. ⏳ Optimizar performance
12. ⏳ Tests E2E completos

---

## 🤝 Contribución

### Naming Conventions

- **Archivos**: `kebab-case` (ej: `create-user.dto.ts`)
- **Clases**: `PascalCase` (ej: `CreateUserDto`)
- **Variables/Funciones**: `camelCase` (ej: `findUserById`)
- **Constantes**: `UPPER_SNAKE_CASE` (ej: `MAX_LOGIN_ATTEMPTS`)

### Estructura de Commits

```
feat(users): implementar creación de usuarios con validación
fix(equipos): corregir cálculo de disponibilidad
refactor(cotizaciones): migrar a arquitectura vertical slices
docs(readme): actualizar guía de instalación
```

---

## 📞 Soporte

Para preguntas o problemas:
1. Revisar la documentación en los archivos `.md`
2. Consultar Swagger: http://localhost:3000/api/docs
3. Revisar logs del backend

---

## 📄 Licencia

Proyecto privado - Todos los derechos reservados

---

**Última actualización**: 2025-12-26  
**Versión**: 1.0.0  
**Autor**: Arquitecto de Software Backend Senior  
**Estado**: ✅ Infraestructura base completada, listo para migración de dominios
