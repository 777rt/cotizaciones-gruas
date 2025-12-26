# 🏗️ Arquitectura Backend 2025 - Vertical Slices (Micro-Slices)

## 📋 Índice
1. [Visión General](#visión-general)
2. [Estructura de Carpetas](#estructura-de-carpetas)
3. [Capas de Seguridad](#capas-de-seguridad)
4. [Configuración Main.ts](#configuración-maints)
5. [Ejemplo de Dominio Completo](#ejemplo-de-dominio-completo)
6. [Sincronización Frontend-Backend](#sincronización-frontend-backend)
7. [Guía de Migración](#guía-de-migración)

---

## 🎯 Visión General

### Principios Arquitectónicos
- **Vertical Slices**: Cada dominio es autónomo y contiene todas sus capas
- **Domain-Driven Design (DDD)**: Organización por dominios de negocio
- **Clean Architecture**: Separación clara de responsabilidades
- **SOLID**: Principios aplicados en cada capa
- **Type Safety**: Contratos compartidos con el frontend

### Beneficios
✅ **Escalabilidad**: Cada dominio puede evolucionar independientemente  
✅ **Mantenibilidad**: Código organizado por contexto de negocio  
✅ **Testabilidad**: Aislamiento facilita pruebas unitarias  
✅ **Onboarding**: Nuevos desarrolladores encuentran código fácilmente  
✅ **Sincronía**: Frontend y Backend comparten la misma estructura  

---

## 📁 Estructura de Carpetas

```
backend/
├── src/
│   ├── domains/                          # 🎯 DOMINIOS DE NEGOCIO
│   │   ├── users/                        # Dominio: Usuarios
│   │   │   ├── application/              # Capa de Aplicación
│   │   │   │   ├── controllers/
│   │   │   │   │   └── users.controller.ts
│   │   │   │   └── dto/
│   │   │   │       ├── create-user.dto.ts
│   │   │   │       ├── update-user.dto.ts
│   │   │   │       └── user-response.dto.ts
│   │   │   ├── domain/                   # Capa de Dominio
│   │   │   │   ├── services/
│   │   │   │   │   ├── users.service.ts
│   │   │   │   │   ├── password-validation.service.ts
│   │   │   │   │   └── password-reset.service.ts
│   │   │   │   └── interfaces/
│   │   │   │       └── user.interface.ts
│   │   │   ├── infrastructure/           # Capa de Infraestructura
│   │   │   │   ├── entities/
│   │   │   │   │   └── user.entity.ts
│   │   │   │   ├── repositories/
│   │   │   │   │   └── users.repository.ts
│   │   │   │   └── adapters/
│   │   │   │       └── email.adapter.ts
│   │   │   └── users.module.ts           # Módulo NestJS
│   │   │
│   │   ├── equipos/                      # Dominio: Equipos
│   │   │   ├── application/
│   │   │   │   ├── controllers/
│   │   │   │   │   └── equipos.controller.ts
│   │   │   │   └── dto/
│   │   │   │       ├── create-equipo.dto.ts
│   │   │   │       └── update-equipo.dto.ts
│   │   │   ├── domain/
│   │   │   │   ├── services/
│   │   │   │   │   ├── equipos.service.ts
│   │   │   │   │   └── disponibilidad.service.ts
│   │   │   │   └── interfaces/
│   │   │   │       └── equipo.interface.ts
│   │   │   ├── infrastructure/
│   │   │   │   ├── entities/
│   │   │   │   │   ├── equipo.entity.ts
│   │   │   │   │   └── mantenimiento.entity.ts
│   │   │   │   └── repositories/
│   │   │   │       └── equipos.repository.ts
│   │   │   └── equipos.module.ts
│   │   │
│   │   ├── cotizaciones/                 # Dominio: Cotizaciones
│   │   │   ├── application/
│   │   │   ├── domain/
│   │   │   ├── infrastructure/
│   │   │   └── cotizaciones.module.ts
│   │   │
│   │   ├── clientes/                     # Dominio: Clientes
│   │   ├── logistics/                    # Dominio: Logística
│   │   ├── comisiones/                   # Dominio: Comisiones
│   │   ├── notifications/                # Dominio: Notificaciones
│   │   └── auth/                         # Dominio: Autenticación
│   │
│   ├── shared/                           # 🔧 CÓDIGO COMPARTIDO
│   │   ├── contracts/                    # Contratos compartidos con Frontend
│   │   │   ├── users/
│   │   │   │   └── user.contract.ts
│   │   │   ├── equipos/
│   │   │   │   └── equipo.contract.ts
│   │   │   └── index.ts
│   │   ├── common/                       # Utilidades comunes
│   │   │   ├── decorators/
│   │   │   │   ├── correlation-id.decorator.ts
│   │   │   │   └── api-response.decorator.ts
│   │   │   ├── filters/
│   │   │   │   └── global-exception.filter.ts
│   │   │   ├── interceptors/
│   │   │   │   ├── logging.interceptor.ts
│   │   │   │   └── transform.interceptor.ts
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   ├── pipes/
│   │   │   │   └── validation.pipe.ts
│   │   │   └── middleware/
│   │   │       ├── correlation-id.middleware.ts
│   │   │       └── request-logger.middleware.ts
│   │   └── config/                       # Configuración global
│   │       ├── database.config.ts
│   │       ├── jwt.config.ts
│   │       └── app.config.ts
│   │
│   ├── main.ts                           # Punto de entrada
│   └── app.module.ts                     # Módulo raíz
│
├── test/                                 # Tests E2E
├── uploads/                              # Archivos subidos
└── package.json
```

---

## 🔒 Capas de Seguridad

### 1. Helmet - Protección de Headers HTTP
```typescript
import helmet from '@nestjs/platform-express';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
```

**Protege contra:**
- Clickjacking (X-Frame-Options)
- MIME-sniffing (X-Content-Type-Options)
- XSS (X-XSS-Protection)

### 2. CORS con Whitelist Dinámica
```typescript
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
  'http://localhost:4200',
  'https://app.example.com',
];

app.enableCors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-ID'],
});
```

### 3. Rate Limiting (Throttler)
```typescript
import { ThrottlerModule } from '@nestjs/throttler';

ThrottlerModule.forRoot({
  ttl: 60,        // 60 segundos
  limit: 100,     // 100 requests por ventana
});
```

**Protege contra:**
- Fuerza bruta en login
- DDoS
- Scraping abusivo

### 4. Validation Pipe Estricto
```typescript
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,              // Elimina propiedades no definidas
  forbidNonWhitelisted: true,   // Rechaza requests con campos extras
  transform: true,              // Transforma tipos automáticamente
  transformOptions: {
    enableImplicitConversion: true,
  },
  exceptionFactory: (errors) => {
    const messages = errors.map(err => ({
      field: err.property,
      errors: Object.values(err.constraints || {}),
    }));
    return new BadRequestException({
      statusCode: 400,
      message: 'Validation failed',
      errors: messages,
    });
  },
}));
```

### 5. Graceful Shutdown
```typescript
app.enableShutdownHooks();

process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, closing HTTP server...');
  await app.close();
  console.log('✅ HTTP server closed');
  process.exit(0);
});
```

---

## ⚙️ Configuración Main.ts

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import * as dotenv from 'dotenv';
import { GlobalExceptionFilter } from './shared/common/filters/global-exception.filter';
import { LoggingInterceptor } from './shared/common/interceptors/logging.interceptor';
import { CorrelationIdMiddleware } from './shared/common/middleware/correlation-id.middleware';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // 🔒 SEGURIDAD: Helmet
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }));

  // 🔒 SEGURIDAD: CORS con Whitelist
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:4200',
    'http://localhost:4201',
  ];

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`🚫 CORS blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-ID'],
  });

  // ✅ VALIDACIÓN: Pipe Global Estricto
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
      exposeDefaultValues: true,
    },
    exceptionFactory: (errors) => {
      const messages = errors.map(err => ({
        field: err.property,
        errors: Object.values(err.constraints || {}),
        value: err.value,
      }));
      return new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: messages,
        timestamp: new Date().toISOString(),
      });
    },
  }));

  // 📊 OBSERVABILIDAD: Global Exception Filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // 📊 OBSERVABILIDAD: Logging Interceptor
  app.useGlobalInterceptors(new LoggingInterceptor());

  // 🔍 TRAZABILIDAD: Correlation ID
  app.use(CorrelationIdMiddleware);

  // 🌐 API Prefix
  app.setGlobalPrefix('api/v1');

  // 📚 SWAGGER: Documentación OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Cotizaciones Grúas API')
    .setDescription('API Backend para Sistema de Cotizaciones de Grúas')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('users', 'Gestión de Usuarios')
    .addTag('equipos', 'Gestión de Equipos')
    .addTag('cotizaciones', 'Gestión de Cotizaciones')
    .addTag('clientes', 'Gestión de Clientes')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // 🛑 RESILIENCIA: Graceful Shutdown
  app.enableShutdownHooks();

  process.on('SIGTERM', async () => {
    console.log('🛑 SIGTERM received, closing HTTP server...');
    await app.close();
    console.log('✅ HTTP server closed');
    process.exit(0);
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log('');
  console.log('🚀 ════════════════════════════════════════════════════════');
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📡 API prefix: /api/v1`);
  console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
  console.log(`🔐 CORS enabled for: ${allowedOrigins.join(', ')}`);
  console.log('🚀 ════════════════════════════════════════════════════════');
  console.log('');
}

bootstrap();
```

---

## 📦 Ejemplo de Dominio Completo: USERS

### 1. Módulo Principal
**`src/domains/users/users.module.ts`**
```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './application/controllers/users.controller';
import { UsersService } from './domain/services/users.service';
import { PasswordValidationService } from './domain/services/password-validation.service';
import { PasswordResetService } from './domain/services/password-reset.service';
import { User } from './infrastructure/entities/user.entity';
import { UsersRepository } from './infrastructure/repositories/users.repository';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [
    UsersService,
    PasswordValidationService,
    PasswordResetService,
    UsersRepository,
  ],
  exports: [UsersService],
})
export class UsersModule {}
```

### 2. Controlador (Application Layer)
**`src/domains/users/application/controllers/users.controller.ts`**
```typescript
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../../domain/services/users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserResponseDto } from '../dto/user-response.dto';
import { JwtAuthGuard } from '@/shared/common/guards/jwt-auth.guard';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear nuevo usuario' })
  @ApiResponse({ status: 201, description: 'Usuario creado exitosamente', type: UserResponseDto })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los usuarios' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios', type: [UserResponseDto] })
  async findAll(): Promise<UserResponseDto[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  @ApiResponse({ status: 200, description: 'Usuario encontrado', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  async findOne(@Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar usuario' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado', type: UserResponseDto })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar usuario' })
  @ApiResponse({ status: 204, description: 'Usuario eliminado' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.usersService.remove(+id);
  }
}
```

### 3. DTOs (Application Layer)
**`src/domains/users/application/dto/create-user.dto.ts`**
```typescript
import { IsEmail, IsString, MinLength, MaxLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum UserRole {
  ADMIN = 'admin',
  COMERCIAL = 'comercial',
  OPERADOR = 'operador',
  CLIENTE = 'cliente',
}

export class CreateUserDto {
  @ApiProperty({ example: 'john.doe@example.com', description: 'Email del usuario' })
  @IsEmail({}, { message: 'El email debe ser válido' })
  email: string;

  @ApiProperty({ example: 'John Doe', description: 'Nombre completo del usuario' })
  @IsString()
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  nombre: string;

  @ApiProperty({ example: 'SecurePass123!', description: 'Contraseña del usuario' })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  password: string;

  @ApiProperty({ example: 'comercial', enum: UserRole, description: 'Rol del usuario' })
  @IsEnum(UserRole, { message: 'El rol debe ser válido' })
  rol: UserRole;

  @ApiProperty({ example: '+56912345678', required: false })
  @IsOptional()
  @IsString()
  telefono?: string;
}
```

**`src/domains/users/application/dto/user-response.dto.ts`**
```typescript
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @Expose()
  @ApiProperty({ example: 1 })
  id: number;

  @Expose()
  @ApiProperty({ example: 'john.doe@example.com' })
  email: string;

  @Expose()
  @ApiProperty({ example: 'John Doe' })
  nombre: string;

  @Expose()
  @ApiProperty({ example: 'comercial' })
  rol: string;

  @Expose()
  @ApiProperty({ example: '+56912345678' })
  telefono?: string;

  @Expose()
  @ApiProperty({ example: '2025-01-15T10:30:00Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2025-01-15T10:30:00Z' })
  updatedAt: Date;
}
```

### 4. Servicio (Domain Layer)
**`src/domains/users/domain/services/users.service.ts`**
```typescript
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import { CreateUserDto } from '../../application/dto/create-user.dto';
import { UpdateUserDto } from '../../application/dto/update-user.dto';
import { UserResponseDto } from '../../application/dto/user-response.dto';
import { PasswordValidationService } from './password-validation.service';
import * as bcrypt from 'bcryptjs';
import { plainToClass } from 'class-transformer';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordValidationService: PasswordValidationService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Validar si el email ya existe
    const existingUser = await this.usersRepository.findByEmail(createUserDto.email);
    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    // Validar fortaleza de contraseña
    this.passwordValidationService.validate(createUserDto.password);

    // Hash de contraseña
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Crear usuario
    const user = await this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return plainToClass(UserResponseDto, user);
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findAll();
    return users.map(user => plainToClass(UserResponseDto, user));
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return plainToClass(UserResponseDto, user);
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    // Si se actualiza la contraseña, validar y hashear
    if (updateUserDto.password) {
      this.passwordValidationService.validate(updateUserDto.password);
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.usersRepository.update(id, updateUserDto);
    return plainToClass(UserResponseDto, updatedUser);
  }

  async remove(id: number): Promise<void> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    await this.usersRepository.delete(id);
  }
}
```

### 5. Entidad (Infrastructure Layer)
**`src/domains/users/infrastructure/entities/user.entity.ts`**
```typescript
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  nombre: string;

  @Column()
  password: string;

  @Column()
  rol: string;

  @Column({ nullable: true })
  telefono: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

### 6. Repositorio (Infrastructure Layer)
**`src/domains/users/infrastructure/repositories/users.repository.ts`**
```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  async create(data: Partial<User>): Promise<User> {
    const user = this.repository.create(data);
    return this.repository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.repository.find();
  }

  async findById(id: number): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  async update(id: number, data: Partial<User>): Promise<User> {
    await this.repository.update(id, data);
    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
```

---

## 🔄 Sincronización Frontend-Backend

### 1. Contratos Compartidos
**`backend/src/shared/contracts/users/user.contract.ts`**
```typescript
export interface UserContract {
  id: number;
  email: string;
  nombre: string;
  rol: 'admin' | 'comercial' | 'operador' | 'cliente';
  telefono?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserContract {
  email: string;
  nombre: string;
  password: string;
  rol: 'admin' | 'comercial' | 'operador' | 'cliente';
  telefono?: string;
}

export interface UpdateUserContract {
  email?: string;
  nombre?: string;
  password?: string;
  rol?: 'admin' | 'comercial' | 'operador' | 'cliente';
  telefono?: string;
}
```

### 2. Script de Sincronización
**`scripts/sync-contracts.ts`**
```typescript
import * as fs from 'fs';
import * as path from 'path';

const BACKEND_CONTRACTS = path.join(__dirname, '../backend/src/shared/contracts');
const FRONTEND_CONTRACTS = path.join(__dirname, '../frontend/src/app/shared/contracts');

function syncContracts() {
  console.log('🔄 Sincronizando contratos Backend → Frontend...');

  // Copiar todos los archivos .contract.ts
  const files = fs.readdirSync(BACKEND_CONTRACTS, { recursive: true });
  
  files.forEach((file: string) => {
    if (file.endsWith('.contract.ts')) {
      const source = path.join(BACKEND_CONTRACTS, file);
      const dest = path.join(FRONTEND_CONTRACTS, file);
      
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(source, dest);
      
      console.log(`✅ Sincronizado: ${file}`);
    }
  });

  console.log('✅ Sincronización completada');
}

syncContracts();
```

### 3. Uso en Frontend
**`frontend/src/app/domains/users/data-access/users.service.ts`**
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserContract, CreateUserContract } from '@shared/contracts/users/user.contract';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private apiUrl = 'http://localhost:3000/api/v1/users';

  constructor(private http: HttpClient) {}

  getAll(): Observable<UserContract[]> {
    return this.http.get<UserContract[]>(this.apiUrl);
  }

  create(user: CreateUserContract): Observable<UserContract> {
    return this.http.post<UserContract>(this.apiUrl, user);
  }
}
```

---

## 🚀 Guía de Migración

### Paso 1: Instalar Dependencias Faltantes
```bash
npm install --save @nestjs/swagger helmet @nestjs/throttler
npm install --save-dev @types/helmet
```

### Paso 2: Crear Estructura de Carpetas
```bash
# Crear estructura base
mkdir -p src/domains
mkdir -p src/shared/contracts
mkdir -p src/shared/common/{decorators,filters,interceptors,guards,pipes,middleware}
mkdir -p src/shared/config
```

### Paso 3: Migrar Módulo por Módulo
1. Crear carpeta del dominio en `src/domains/<nombre>`
2. Crear subcarpetas: `application/`, `domain/`, `infrastructure/`
3. Mover archivos existentes a las capas correspondientes
4. Actualizar imports
5. Probar que el módulo funciona

### Paso 4: Implementar Capas de Seguridad
1. Crear `GlobalExceptionFilter`
2. Crear `LoggingInterceptor`
3. Crear `CorrelationIdMiddleware`
4. Actualizar `main.ts` con la configuración completa

### Paso 5: Generar Contratos
1. Extraer interfaces de DTOs a `shared/contracts`
2. Configurar script de sincronización
3. Ejecutar sincronización inicial

---

## 📚 Recursos Adicionales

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

### Testing
```typescript
// users.service.spec.ts
describe('UsersService', () => {
  let service: UsersService;
  let repository: UsersRepository;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UsersRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should create a user', async () => {
    const dto = { email: 'test@test.com', nombre: 'Test', password: 'Pass123!', rol: 'admin' };
    const result = await service.create(dto);
    expect(result.email).toBe(dto.email);
  });
});
```

---

## ✅ Checklist de Implementación

- [ ] Instalar dependencias faltantes
- [ ] Crear estructura de carpetas
- [ ] Implementar Global Exception Filter
- [ ] Implementar Logging Interceptor
- [ ] Implementar Correlation ID Middleware
- [ ] Configurar Helmet
- [ ] Configurar CORS con whitelist
- [ ] Configurar Rate Limiting
- [ ] Configurar Validation Pipe estricto
- [ ] Configurar Graceful Shutdown
- [ ] Migrar dominio Users
- [ ] Migrar dominio Equipos
- [ ] Migrar dominio Cotizaciones
- [ ] Migrar dominio Clientes
- [ ] Crear contratos compartidos
- [ ] Configurar script de sincronización
- [ ] Generar documentación Swagger
- [ ] Escribir tests unitarios
- [ ] Escribir tests E2E
- [ ] Actualizar README

---

**Autor**: Arquitecto de Software Backend Senior  
**Fecha**: 2025-12-26  
**Versión**: 1.0.0
