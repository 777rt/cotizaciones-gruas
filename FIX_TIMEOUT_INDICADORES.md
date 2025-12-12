# Fix: Timeout en API de Indicadores Económicos

## Problema Identificado

Al recargar la página, la API de indicadores económicos devolvía errores de timeout:

```
GET /indicadores call received. Fetching external API...
Fetching uf...
Fetching dolar...
Fetching euro...
Failed to fetch uf: timeout of 1500ms exceeded
Failed to fetch dolar: timeout of 1500ms exceeded
Failed to fetch euro: timeout of 1500ms exceeded
Returning indicators data (real or fallback).
```

### Causa Raíz

El timeout configurado era de **1500ms (1.5 segundos)**, lo cual es insuficiente para peticiones a APIs externas como `mindicador.cl`, especialmente considerando:
- Latencia de red
- Carga del servidor externo
- Tiempo de procesamiento de la API

## Soluciones Implementadas

### 1. Aumento del Timeout

**Cambio:** `1500ms` → `10000ms` (10 segundos)

```typescript
const timeoutMs = 10000; // 10 seconds timeout
```

**Beneficio:** Permite que las peticiones tengan tiempo suficiente para completarse exitosamente.

### 2. Sistema de Caché en Memoria

**Implementación:**
```typescript
private cache: { data: any; timestamp: number } | null = null;
private cacheTTL = 5 * 60 * 1000; // 5 minutes cache
```

**Funcionamiento:**
- Al recibir una petición, primero verifica si hay datos en caché válidos
- Si los datos tienen menos de 5 minutos, los devuelve inmediatamente
- Si no hay caché o está expirado, hace la petición a la API externa
- Almacena el resultado en caché para futuras peticiones

**Beneficios:**
- ✅ Reduce la carga en la API externa
- ✅ Mejora el tiempo de respuesta (casi instantáneo para peticiones en caché)
- ✅ Evita timeouts en recargas frecuentes
- ✅ Reduce el consumo de ancho de banda

## Flujo Mejorado

```
Usuario recarga página
    ↓
GET /indicadores
    ↓
¿Hay caché válido? (< 5 min)
    ↓ NO                    ↓ SÍ
Fetch API externa      Retornar caché
(timeout: 10s)         (instantáneo)
    ↓
Guardar en caché
    ↓
Retornar datos
```

## Resultados Esperados

### Antes
- ❌ Timeouts frecuentes (1.5s)
- ❌ Peticiones repetidas en cada recarga
- ❌ Uso innecesario de la API externa

### Después
- ✅ Timeout razonable (10s)
- ✅ Caché de 5 minutos
- ✅ Respuestas casi instantáneas en recargas
- ✅ Uso eficiente de recursos

## Monitoreo

Para verificar que el sistema funciona correctamente, revisa los logs del backend:

```
GET /indicadores call received. Fetching external API...
Returning cached data.  ← Indica que se usó el caché
```

O si es la primera petición o el caché expiró:

```
GET /indicadores call received. Fetching external API...
Fetching uf...
Fetched uf successfully.
Fetching dolar...
Fetched dolar successfully.
Fetching euro...
Fetched euro successfully.
Returning indicators data (real or fallback).
```

## Consideraciones Futuras

### Mejoras Posibles

1. **Caché Persistente:** Usar Redis o similar para mantener el caché entre reinicios del servidor
2. **Invalidación Inteligente:** Invalidar caché basado en horarios de actualización de mindicador.cl
3. **Retry Logic:** Implementar reintentos con backoff exponencial
4. **Health Check:** Endpoint para verificar el estado de la API externa

### Configuración Recomendada

Si necesitas ajustar los tiempos:

```typescript
// En indicadores.controller.ts
private cacheTTL = 5 * 60 * 1000; // Ajustar según necesidad
const timeoutMs = 10000; // Ajustar según latencia observada
```

## Archivo Modificado

- `backend/src/modules/indicadores/indicadores.controller.ts`

## Testing

Para probar los cambios:

1. Recarga la página varias veces
2. Observa los logs del backend
3. La primera petición debería tardar ~2-5 segundos
4. Las siguientes peticiones (dentro de 5 min) deberían ser instantáneas
5. No deberías ver más mensajes de timeout

---

**Fecha:** 2025-12-12  
**Autor:** Antigravity AI  
**Versión:** 1.0
