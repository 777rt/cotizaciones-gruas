# 🚀 Guía de Migración - Backend a Arquitectura Vertical Slices

## 📋 Índice
1. [Preparación](#preparación)
2. [Migración Paso a Paso](#migración-paso-a-paso)
3. [Verificación](#verificación)
4. [Troubleshooting](#troubleshooting)

---

## 🎯 Preparación

### 1. Backup del Código Actual
```bash
# Crear rama de backup
git checkout -b backup-before-refactor
git add .
git commit -m "Backup antes de refactorización a vertical slices"

# Crear rama de trabajo
git checkout -b refactor/vertical-slices
```

### 2. Instalar Dependencias Nuevas
```bash
cd backend
npm install --save @nestjs/swagger swagger-ui-express helmet @nestjs/throttler
npm install --save-dev @types/helmet
```

### 3. Verificar Dependencias Existentes
```bash
npm list class-validator class-transformer @nestjs/typeorm typeorm
```

---

## 🔄 Migración Paso a Paso

### PASO 1: Crear Infraestructura Compartida

#### 1.1 Crear Estructura de Carpetas
```bash
cd backend/src

# Crear carpetas compartidas
mkdir -p shared/common/filters
mkdir -p shared/common/interceptors
mkdir -p shared/common/middleware
mkdir -p shared/common/guards
mkdir -p shared/common/decorators
mkdir -p shared/contracts
mkdir -p shared/config
```

#### 1.2 Copiar Archivos de Infraestructura
Los siguientes archivos ya fueron creados:
- ✅ `shared/common/filters/global-exception.filter.ts`
- ✅ `shared/common/interceptors/logging.interceptor.ts`
- ✅ `shared/common/middleware/correlation-id.middleware.ts`

#### 1.3 Actualizar main.ts
El archivo `main.ts` ya fue actualizado con:
- ✅ Global Exception Filter
- ✅ Logging Interceptor
- ✅ Correlation ID Middleware
- ✅ Swagger Documentation
- ✅ CORS dinámico
- ✅ Validation Pipe estricto
- ✅ Graceful Shutdown

---

### PASO 2: Migrar Dominio USERS (Ejemplo Completo)

#### 2.1 Crear Estructura del Dominio
```bash
cd backend/src

# Crear estructura de vertical slices
mkdir -p domains/users/application/controllers
mkdir -p domains/users/application/dto
mkdir -p domains/users/domain/services
mkdir -p domains/users/domain/interfaces
mkdir -p domains/users/infrastructure/entities
mkdir -p domains/users/infrastructure/repositories
```

#### 2.2 Archivos Creados (Ya Completados)
- ✅ `domains/users/users.module.ts`
- ✅ `domains/users/application/controllers/users.controller.ts`
- ✅ `domains/users/application/dto/create-user.dto.ts`
- ✅ `domains/users/application/dto/update-user.dto.ts`
- ✅ `domains/users/application/dto/user-response.dto.ts`
- ✅ `domains/users/application/dto/change-password.dto.ts`
- ✅ `domains/users/domain/services/users.service.ts`
- ✅ `domains/users/domain/services/password-validation.service.ts`
- ✅ `domains/users/domain/services/password-reset.service.ts`
- ✅ `domains/users/infrastructure/entities/user.entity.ts`
- ✅ `domains/users/infrastructure/repositories/users.repository.ts`

#### 2.3 Actualizar app.module.ts
```typescript
// backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

// Importar el nuevo módulo de usuarios
import { UsersModule } from './domains/users/users.module';

// Mantener módulos existentes temporalmente
import { UsersModule as OldUsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      // ... configuración existente
    }),
    
    // NUEVO: Módulo refactorizado
    UsersModule,
    
    // TEMPORAL: Módulo antiguo (comentar después de migrar)
    // OldUsersModule,
    
    // ... otros módulos
  ],
})
export class AppModule {}
```

#### 2.4 Probar el Dominio Users
```bash
# Reiniciar el backend
npm run start:dev

# Verificar Swagger
# Abrir: http://localhost:3000/api/docs
# Buscar el tag "users" y probar los endpoints
```

---

### PASO 3: Migrar Dominio EQUIPOS

#### 3.1 Crear Estructura
```bash
cd backend/src

mkdir -p domains/equipos/application/controllers
mkdir -p domains/equipos/application/dto
mkdir -p domains/equipos/domain/services
mkdir -p domains/equipos/infrastructure/entities
mkdir -p domains/equipos/infrastructure/repositories
```

#### 3.2 Mover Archivos Existentes

**Desde:** `modules/equipos/`  
**Hacia:** `domains/equipos/`

```bash
# Controlador
mv modules/equipos/equipos.controller.ts domains/equipos/application/controllers/

# DTOs
mv modules/equipos/dtos/*.dto.ts domains/equipos/application/dto/

# Servicios
mv modules/equipos/equipos.service.ts domains/equipos/domain/services/

# Entidades
mv modules/equipos/entities/*.entity.ts domains/equipos/infrastructure/entities/
```

#### 3.3 Crear Repositorio
```typescript
// domains/equipos/infrastructure/repositories/equipos.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from '../entities/equipo.entity';

@Injectable()
export class EquiposRepository {
  constructor(
    @InjectRepository(Equipo)
    private readonly repository: Repository<Equipo>,
  ) {}

  async findAll(): Promise<Equipo[]> {
    return this.repository.find();
  }

  async findById(id: number): Promise<Equipo | null> {
    return this.repository.findOne({ where: { id } });
  }

  // ... más métodos
}
```

#### 3.4 Actualizar Módulo
```typescript
// domains/equipos/equipos.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EquiposController } from './application/controllers/equipos.controller';
import { EquiposService } from './domain/services/equipos.service';
import { Equipo } from './infrastructure/entities/equipo.entity';
import { EquiposRepository } from './infrastructure/repositories/equipos.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Equipo])],
  controllers: [EquiposController],
  providers: [EquiposService, EquiposRepository],
  exports: [EquiposService],
})
export class EquiposModule {}
```

#### 3.5 Actualizar Imports en Controlador y Servicio
```typescript
// Actualizar todos los imports relativos
// Antes:
import { CreateEquipoDto } from '../dtos/create-equipo.dto';

// Después:
import { CreateEquipoDto } from '../../application/dto/create-equipo.dto';
```

---

### PASO 4: Migrar Dominio COTIZACIONES

Seguir el mismo patrón que EQUIPOS:

1. Crear estructura de carpetas
2. Mover archivos existentes
3. Crear repositorio
4. Actualizar módulo
5. Actualizar imports

---

### PASO 5: Migrar Dominios Restantes

Aplicar el mismo proceso a:
- ✅ `clientes` → `domains/clientes/`
- ✅ `logistics` → `domains/logistics/`
- ✅ `comisiones` → `domains/comisiones/`
- ✅ `notifications` → `domains/notifications/`
- ✅ `auth` → `domains/auth/`

---

### PASO 6: Crear Contratos Compartidos

#### 6.1 Extraer Interfaces de DTOs
Para cada dominio, crear archivo `.contract.ts`:

```typescript
// shared/contracts/equipos/equipo.contract.ts
export interface EquipoContract {
  id: number;
  marca: string;
  modelo: string;
  // ... campos
}

export interface CreateEquipoContract {
  marca: string;
  modelo: string;
  // ... campos
}
```

#### 6.2 Configurar Script de Sincronización
```bash
# Agregar al package.json raíz
{
  "scripts": {
    "sync-contracts": "ts-node scripts/sync-contracts.ts"
  }
}

# Ejecutar sincronización
npm run sync-contracts
```

---

### PASO 7: Limpiar Código Antiguo

Una vez que todos los dominios estén migrados y probados:

```bash
# Eliminar carpeta modules antigua
rm -rf backend/src/modules

# Actualizar app.module.ts para remover imports antiguos
```

---

## ✅ Verificación

### Checklist de Migración por Dominio

Para cada dominio migrado, verificar:

- [ ] ✅ Estructura de carpetas creada correctamente
- [ ] ✅ Archivos movidos a las capas correspondientes
- [ ] ✅ Repositorio creado e inyectado
- [ ] ✅ Módulo actualizado con imports correctos
- [ ] ✅ Todos los imports relativos actualizados
- [ ] ✅ DTOs con decoradores de Swagger
- [ ] ✅ Controlador con documentación Swagger
- [ ] ✅ Servicio con lógica de negocio
- [ ] ✅ Entidad con índices de BD
- [ ] ✅ Contratos compartidos creados
- [ ] ✅ Tests unitarios actualizados
- [ ] ✅ Backend compila sin errores
- [ ] ✅ Endpoints funcionan en Swagger

### Comandos de Verificación

```bash
# Compilar backend
npm run build

# Verificar errores de TypeScript
npx tsc --noEmit

# Ejecutar tests
npm run test

# Verificar Swagger
# http://localhost:3000/api/docs
```

---

## 🐛 Troubleshooting

### Error: "Cannot find module"
**Causa**: Imports relativos incorrectos después de mover archivos

**Solución**:
```typescript
// Actualizar todos los imports
// Usar rutas relativas correctas desde la nueva ubicación
import { Service } from '../../domain/services/service';
```

### Error: "Circular dependency detected"
**Causa**: Módulos importándose mutuamente

**Solución**:
```typescript
// Usar forwardRef
import { forwardRef } from '@nestjs/common';

@Module({
  imports: [forwardRef(() => OtherModule)],
})
```

### Error: "Repository not found"
**Causa**: Entidad no registrada en TypeOrmModule

**Solución**:
```typescript
// En el módulo del dominio
@Module({
  imports: [TypeOrmModule.forFeature([Entity])],
  // ...
})
```

### Swagger no muestra endpoints
**Causa**: Falta decorador @ApiTags o imports de Swagger

**Solución**:
```typescript
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('domain-name')
@Controller('domain')
export class DomainController {}
```

---

## 📊 Progreso de Migración

### Dominios Completados
- ✅ **users** - 100% migrado y probado
- ⏳ **equipos** - Pendiente
- ⏳ **cotizaciones** - Pendiente
- ⏳ **clientes** - Pendiente
- ⏳ **logistics** - Pendiente
- ⏳ **comisiones** - Pendiente
- ⏳ **notifications** - Pendiente
- ⏳ **auth** - Pendiente

### Infraestructura Compartida
- ✅ Global Exception Filter
- ✅ Logging Interceptor
- ✅ Correlation ID Middleware
- ✅ Swagger Configuration
- ✅ Validation Pipe
- ✅ CORS Configuration
- ⏳ Helmet (pendiente instalación)
- ⏳ Rate Limiting (pendiente configuración)

---

## 🎯 Próximos Pasos

1. **Completar instalación de dependencias**
   ```bash
   npm install helmet @nestjs/throttler
   ```

2. **Habilitar Helmet en main.ts**
   ```typescript
   import helmet from 'helmet';
   app.use(helmet({ /* config */ }));
   ```

3. **Configurar Rate Limiting**
   ```typescript
   import { ThrottlerModule } from '@nestjs/throttler';
   
   @Module({
     imports: [
       ThrottlerModule.forRoot({
         ttl: 60,
         limit: 100,
       }),
     ],
   })
   ```

4. **Migrar siguiente dominio (Equipos)**

5. **Crear tests E2E para dominios migrados**

---

**Última actualización**: 2025-12-26  
**Autor**: Arquitecto de Software Backend Senior
