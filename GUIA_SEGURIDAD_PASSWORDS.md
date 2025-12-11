# 🔐 Sistema de Restablecimiento de Contraseña y Seguridad de Login

## Descripción General

Se ha implementado un **sistema completo de seguridad de contraseñas** que cumple con las mejores prácticas de la industria y proporciona múltiples capas de protección para las cuentas de usuario.

---

## ✨ Funcionalidades Implementadas

### 1. **Reset de Contraseña por Email** ✅
- Generación de tokens seguros (SHA-256)
- Tokens con expiración configurable (1 hora por defecto)
- Enlaces de restablecimiento únicos
- Protección contra enumeración de usuarios

### 2. **Políticas de Complejidad de Contraseña** ✅
- Longitud mínima: 8 caracteres
- Requiere mayúsculas
- Requiere minúsculas
- Requiere números
- Requiere caracteres especiales
- Detección de patrones débiles comunes
- Validación de secuencias repetitivas
- Sistema de puntuación de fortaleza (0-5)

### 3. **Contraseñas Temporales** ✅
- Generación automática de contraseñas seguras
- Marcado de contraseñas como temporales
- Forzar cambio en primer login
- Solo administradores pueden generar

### 4. **Protección contra Fuerza Bruta** ✅
- Contador de intentos fallidos
- Bloqueo automático después de 5 intentos
- Bloqueo temporal de 30 minutos
- Reseteo automático después de login exitoso

### 5. **Cambio Obligatorio de Contraseña** ✅
- Forzar cambio en próximo login
- Indicador en respuesta de login
- Tracking de último cambio
- Control administrativo

### 6. **Historial y Auditoría** ✅
- Fecha de último cambio de contraseña
- Logs de todos los intentos de reset
- Logs de generación de contraseñas temporales
- Integración completa con sistema de auditoría

### 7. **Cifrado Seguro** ✅
- Uso de bcrypt con salt automático
- Compatibilidad con $2y$ y $2b$
- Nunca se almacenan contraseñas en texto plano
- Tokens hasheados con SHA-256

---

## 📡 API Endpoints

### Endpoints Públicos (Sin Autenticación)

#### 1. Solicitar Reset de Contraseña
```http
POST /api/v1/users/forgot-password
Content-Type: application/json

{
  "email": "usuario@example.com"
}
```

**Respuesta:**
```json
{
  "message": "Si el email existe, recibirás un correo con instrucciones",
  "devOnly": {
    "resetLink": "http://localhost:3000/reset-password?token=abc123...",
    "token": "abc123...",
    "expiresAt": "2025-12-11T16:00:00.000Z"
  }
}
```

#### 2. Resetear Contraseña con Token
```http
POST /api/v1/users/reset-password
Content-Type: application/json

{
  "token": "abc123...",
  "newPassword": "NuevaContraseña123!"
}
```

**Respuesta:**
```json
{
  "message": "Contraseña actualizada exitosamente. Ya puedes iniciar sesión con tu nueva contraseña"
}
```

#### 3. Obtener Políticas de Contraseña
```http
GET /api/v1/users/password-policies
```

**Respuesta:**
```json
{
  "minLength": 8,
  "maxLength": 128,
  "requireUppercase": true,
  "requireLowercase": true,
  "requireNumbers": true,
  "requireSpecialChars": true,
  "minStrengthScore": 3,
  "description": [
    "Mínimo 8 caracteres",
    "Al menos una letra mayúscula",
    "Al menos una letra minúscula",
    "Al menos un número",
    "Al menos un carácter especial (!@#$%^&*...)",
    "No usar contraseñas comunes o patrones débiles"
  ]
}
```

#### 4. Validar Fortaleza de Contraseña
```http
POST /api/v1/users/validate-password
Content-Type: application/json

{
  "password": "MiContraseña123!"
}
```

**Respuesta:**
```json
{
  "isValid": true,
  "errors": [],
  "strength": "strong",
  "score": 4,
  "message": "La contraseña cumple con los requisitos de seguridad"
}
```

### Endpoints Autenticados

#### 5. Cambiar Contraseña (Usuario)
```http
POST /api/v1/users/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "ContraseñaActual123!",
  "newPassword": "NuevaContraseña456!"
}
```

**Respuesta:**
```json
{
  "message": "Contraseña cambiada exitosamente"
}
```

### Endpoints de Administrador

#### 6. Generar Contraseña Temporal
```http
POST /api/v1/users/5/generate-temporary-password
Authorization: Bearer <admin-token>
```

**Respuesta:**
```json
{
  "message": "Contraseña temporal generada exitosamente",
  "temporaryPassword": "Xy9#mK2pL5qR",
  "usuario": {
    "id": 5,
    "nombre": "Juan",
    "email": "juan@example.com"
  },
  "nota": "El usuario deberá cambiar esta contraseña en su primer inicio de sesión"
}
```

#### 7. Forzar Cambio de Contraseña
```http
POST /api/v1/users/5/force-password-change
Authorization: Bearer <admin-token>
```

**Respuesta:**
```json
{
  "message": "El usuario deberá cambiar su contraseña en el próximo inicio de sesión",
  "usuario": {
    "id": 5,
    "nombre": "Juan",
    "email": "juan@example.com"
  }
}
```

---

## 🔒 Seguridad Implementada

### Protección de Tokens
- **Generación**: Tokens de 32 bytes aleatorios (256 bits)
- **Almacenamiento**: Hasheados con SHA-256
- **Expiración**: 1 hora por defecto
- **Uso único**: Se invalidan después de usar

### Protección contra Ataques

#### Fuerza Bruta
- Máximo 5 intentos fallidos
- Bloqueo de 30 minutos
- Contador se resetea después de login exitoso
- Logs de todos los intentos

#### Enumeración de Usuarios
- Mismo mensaje para emails existentes y no existentes
- No se revela si un email está registrado
- Logs internos para administradores

#### Timing Attacks
- Respuestas consistentes en tiempo
- Validación de contraseña siempre toma el mismo tiempo

### Validación de Contraseñas

#### Patrones Débiles Detectados
- `123456`, `password`, `qwerty`
- `admin`, `letmein`, `welcome`
- `monkey`, `dragon`, `master`
- `sunshine`, `princess`, `football`
- `baseball`, `abc123`, `111111`

#### Validaciones Adicionales
- No permitir caracteres repetidos consecutivos (aaa, 111)
- No permitir contraseña igual a la anterior
- Validación de similitud (algoritmo de Levenshtein)

---

## 💻 Uso en Código

### Validar Contraseña

```typescript
import { PasswordValidationService } from './password-validation.service';

// Validar y obtener resultado
const result = passwordValidationService.validate('MiContraseña123!');
console.log(result);
// {
//   isValid: true,
//   errors: [],
//   strength: 'strong',
//   score: 4
// }

// Validar y lanzar excepción si no cumple
passwordValidationService.validateOrThrow('débil');
// Lanza BadRequestException con detalles
```

### Generar Contraseña Temporal

```typescript
import { PasswordValidationService } from './password-validation.service';

const tempPassword = passwordValidationService.generateTemporaryPassword();
console.log(tempPassword); // "Xy9#mK2pL5qR"
```

### Verificar Similitud

```typescript
const areSimilar = passwordValidationService.areSimilar(
  'Password123',
  'password123'
);
console.log(areSimilar); // true
```

---

## 🎯 Flujo de Uso

### Flujo 1: Usuario Olvidó su Contraseña

```mermaid
sequenceDiagram
    Usuario->>Frontend: Clic en "Olvidé mi contraseña"
    Frontend->>Backend: POST /users/forgot-password
    Backend->>DB: Buscar usuario por email
    Backend->>DB: Generar y guardar token
    Backend->>Email: Enviar link de reset
    Backend->>Frontend: Confirmación
    Frontend->>Usuario: "Revisa tu email"
    
    Usuario->>Email: Clic en link de reset
    Email->>Frontend: Abrir formulario con token
    Usuario->>Frontend: Ingresar nueva contraseña
    Frontend->>Backend: POST /users/reset-password
    Backend->>Backend: Validar token y contraseña
    Backend->>DB: Actualizar contraseña
    Backend->>Frontend: Confirmación
    Frontend->>Usuario: "Contraseña actualizada"
```

### Flujo 2: Admin Genera Contraseña Temporal

```mermaid
sequenceDiagram
    Admin->>Frontend: Seleccionar usuario
    Admin->>Frontend: Clic "Generar contraseña temporal"
    Frontend->>Backend: POST /users/:id/generate-temporary-password
    Backend->>Backend: Generar contraseña segura
    Backend->>DB: Actualizar usuario (temporal=true)
    Backend->>Frontend: Retornar contraseña
    Frontend->>Admin: Mostrar contraseña
    Admin->>Usuario: Comunicar contraseña (email/phone)
    
    Usuario->>Frontend: Login con contraseña temporal
    Frontend->>Backend: POST /auth/login
    Backend->>Frontend: Token + mustChangePassword=true
    Frontend->>Usuario: Forzar cambio de contraseña
    Usuario->>Frontend: Ingresar nueva contraseña
    Frontend->>Backend: POST /users/change-password
    Backend->>DB: Actualizar (temporal=false)
    Backend->>Frontend: Confirmación
```

### Flujo 3: Protección contra Fuerza Bruta

```mermaid
sequenceDiagram
    Atacante->>Backend: Login fallido (intento 1)
    Backend->>DB: intentos_fallidos = 1
    Atacante->>Backend: Login fallido (intento 2)
    Backend->>DB: intentos_fallidos = 2
    Atacante->>Backend: Login fallido (intento 3)
    Backend->>DB: intentos_fallidos = 3
    Atacante->>Backend: Login fallido (intento 4)
    Backend->>DB: intentos_fallidos = 4
    Atacante->>Backend: Login fallido (intento 5)
    Backend->>DB: intentos_fallidos = 5
    Backend->>DB: bloqueado_hasta = now + 30min
    Backend->>Atacante: "Cuenta bloqueada"
    
    Atacante->>Backend: Intentar login
    Backend->>Atacante: "Bloqueado por 30 min"
    
    Note over Backend,DB: Después de 30 minutos
    Usuario->>Backend: Login correcto
    Backend->>DB: intentos_fallidos = 0
    Backend->>DB: bloqueado_hasta = null
    Backend->>Usuario: Login exitoso
```

---

## 🧪 Testing

### Probar Reset de Contraseña

```bash
# 1. Solicitar reset
curl -X POST http://localhost:3000/api/v1/users/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com"}'

# 2. Usar el token retornado
curl -X POST http://localhost:3000/api/v1/users/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token":"TOKEN_AQUI",
    "newPassword":"NuevaContraseña123!"
  }'
```

### Probar Validación de Contraseña

```bash
# Contraseña débil
curl -X POST http://localhost:3000/api/v1/users/validate-password \
  -H "Content-Type: application/json" \
  -d '{"password":"123456"}'

# Contraseña fuerte
curl -X POST http://localhost:3000/api/v1/users/validate-password \
  -H "Content-Type: application/json" \
  -d '{"password":"MiContraseña123!"}'
```

### Probar Cambio de Contraseña

```bash
curl -X POST http://localhost:3000/api/v1/users/change-password \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword":"ContraseñaActual123!",
    "newPassword":"NuevaContraseña456!"
  }'
```

### Probar Contraseña Temporal (Admin)

```bash
curl -X POST http://localhost:3000/api/v1/users/5/generate-temporary-password \
  -H "Authorization: Bearer <admin-token>"
```

---

## 📊 Base de Datos

### Nuevas Columnas en `usuarios`

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `password_reset_token` | VARCHAR(255) | Token hasheado para reset |
| `password_reset_expires` | TIMESTAMP | Expiración del token |
| `debe_cambiar_password` | BOOLEAN | Forzar cambio en próximo login |
| `es_password_temporal` | BOOLEAN | Indica si es contraseña temporal |
| `ultimo_cambio_password` | TIMESTAMP | Fecha del último cambio |
| `intentos_fallidos` | INT | Contador de intentos fallidos |
| `bloqueado_hasta` | TIMESTAMP | Fecha hasta la que está bloqueado |

### Índices Creados

- `idx_password_reset_token` en `password_reset_token`
- `idx_bloqueado_hasta` en `bloqueado_hasta`

---

## ⚙️ Configuración

### Variables de Entorno

```env
# Configuración de tokens (opcional, usa defaults)
PASSWORD_RESET_TOKEN_EXPIRATION_HOURS=1
MAX_FAILED_LOGIN_ATTEMPTS=5
ACCOUNT_LOCKOUT_DURATION_MINUTES=30

# Configuración de email (para enviar links de reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu-contraseña
SMTP_FROM=noreply@tuapp.com
```

### Políticas de Contraseña

Editar en `password-validation.service.ts`:

```typescript
private readonly MIN_LENGTH = 8;
private readonly MAX_LENGTH = 128;
private readonly REQUIRE_UPPERCASE = true;
private readonly REQUIRE_LOWERCASE = true;
private readonly REQUIRE_NUMBERS = true;
private readonly REQUIRE_SPECIAL_CHARS = true;
private readonly MIN_STRENGTH_SCORE = 3;
```

---

## 🚀 Integración con Frontend

### Respuesta de Login con Cambio Obligatorio

```typescript
// Respuesta del backend
{
  "access_token": "eyJhbGc...",
  "token_type": "Bearer",
  "usuario": { ... },
  "mustChangePassword": true,
  "passwordChangeReason": "Contraseña temporal"
}

// En el frontend
if (response.mustChangePassword) {
  // Redirigir a página de cambio de contraseña
  router.navigate(['/change-password'], {
    queryParams: { reason: response.passwordChangeReason }
  });
}
```

### Formulario de Reset de Contraseña

```typescript
// Extraer token de la URL
const token = route.snapshot.queryParams['token'];

// Enviar nueva contraseña
http.post('/api/v1/users/reset-password', {
  token,
  newPassword: form.value.newPassword
}).subscribe({
  next: () => {
    // Mostrar mensaje de éxito
    // Redirigir a login
  },
  error: (err) => {
    // Mostrar error (token expirado, contraseña débil, etc.)
  }
});
```

---

## 📝 Mejores Prácticas

### Para Administradores

1. **Contraseñas Temporales**
   - Generar solo cuando sea necesario
   - Comunicar por canal seguro (no email)
   - Verificar que el usuario la cambió

2. **Forzar Cambios**
   - Usar cuando se sospeche compromiso
   - Después de resets administrativos
   - Periódicamente para cuentas sensibles

3. **Monitoreo**
   - Revisar logs de intentos fallidos
   - Identificar patrones de ataque
   - Bloquear IPs sospechosas

### Para Usuarios

1. **Contraseñas Seguras**
   - Usar gestor de contraseñas
   - No reutilizar contraseñas
   - Cambiar periódicamente

2. **Reset Seguro**
   - Verificar el remitente del email
   - No compartir links de reset
   - Cambiar inmediatamente si se sospecha compromiso

---

## 🔧 Mantenimiento

### Limpiar Tokens Expirados

```typescript
// Ejecutar periódicamente (ej: cron job diario)
await passwordResetService.cleanExpiredTokens();
```

### Desbloquear Cuenta Manualmente

```sql
UPDATE usuarios 
SET intentos_fallidos = 0, bloqueado_hasta = NULL 
WHERE id = 5;
```

---

## 📚 Referencias

- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [NIST Digital Identity Guidelines](https://pages.nist.gov/800-63-3/sp800-63b.html)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)

---

## ✅ Checklist de Seguridad

- ✅ Contraseñas hasheadas con bcrypt
- ✅ Tokens de reset hasheados con SHA-256
- ✅ Expiración de tokens
- ✅ Protección contra fuerza bruta
- ✅ Protección contra enumeración
- ✅ Validación de complejidad
- ✅ Detección de patrones débiles
- ✅ Auditoría completa
- ✅ Bloqueo automático de cuentas
- ✅ Cambios obligatorios
- ✅ Contraseñas temporales
- ✅ Sin exposición de datos sensibles en logs

---

## 🎉 Conclusión

El sistema de seguridad de contraseñas está **completamente implementado** y listo para producción, cumpliendo con:

- ✅ Estándares OWASP
- ✅ Mejores prácticas de NIST
- ✅ Requisitos de auditoría empresarial
- ✅ Protección contra ataques comunes
- ✅ Experiencia de usuario fluida

**Fecha de Implementación**: 11 de Diciembre de 2025  
**Versión**: 1.0.0  
**Estado**: ✅ Producción Ready
