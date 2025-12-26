# 📦 Instalación de Dependencias Backend 2025

## Dependencias Requeridas

```bash
# Swagger/OpenAPI para documentación automática
npm install --save @nestjs/swagger swagger-ui-express

# Helmet para seguridad de headers HTTP
npm install --save helmet
npm install --save-dev @types/helmet

# Throttler para Rate Limiting
npm install --save @nestjs/throttler

# Class Transformer y Validator (ya instalados, verificar versiones)
npm install --save class-transformer class-validator

# TypeORM y MySQL (ya instalados)
# npm install --save @nestjs/typeorm typeorm mysql2
```

## Comando Único de Instalación

```bash
cd backend
npm install --save @nestjs/swagger swagger-ui-express helmet @nestjs/throttler
npm install --save-dev @types/helmet
```

## Verificación

Después de instalar, verifica que las versiones sean compatibles:

```bash
npm list @nestjs/swagger
npm list helmet
npm list @nestjs/throttler
```

## Variables de Entorno

Agrega a tu archivo `.env`:

```env
# CORS Origins (separados por coma)
ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=100

# Puerto del servidor
PORT=3000
```

## Próximos Pasos

1. ✅ Instalar dependencias
2. ✅ Configurar variables de entorno
3. ✅ Reiniciar el backend
4. ✅ Verificar Swagger en http://localhost:3000/api/docs
5. ✅ Comenzar migración de dominios
