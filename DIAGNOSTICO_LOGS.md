# 🔍 Diagnóstico: Logs del Sistema No Aparecen

## Problema Identificado

Los logs del sistema y la actividad reciente **no están apareciendo** en el frontend.

---

## 🎯 Causa Principal Identificada

**El controlador `ActivityLogsController` tiene autenticación JWT obligatoria** en todos sus endpoints:

```typescript
@Controller('activity-logs')
@UseGuards(JwtAuthGuard)  // ← ESTO REQUIERE AUTENTICACIÓN EN TODOS LOS ENDPOINTS
export class ActivityLogsController {
```

Esto significa que **TODOS los endpoints de logs requieren un token JWT válido**.

---

## 🔍 Posibles Causas del Problema

### 1. **Token JWT No Se Está Enviando** ⚠️
El frontend no está incluyendo el token en las peticiones.

**Verificar:**
```typescript
// En el frontend, las peticiones deben incluir:
headers: {
  'Authorization': `Bearer ${token}`
}
```

### 2. **Token JWT Expirado** ⚠️
El token puede haber expirado.

**Verificar:**
- Revisar la consola del navegador
- Buscar errores 401 Unauthorized
- Verificar si el usuario sigue autenticado

### 3. **Servicio de Logs con Error** ⚠️
Puede haber un error en el servicio que impide retornar los datos.

### 4. **Base de Datos Sin Datos** ⚠️
La tabla `activity_logs` puede estar vacía.

### 5. **Mapeo de Columnas Incorrecto** ⚠️
El error que vimos antes con `tipoAccion` vs `tipo_accion`.

---

## 🛠️ Pasos de Diagnóstico

### Paso 1: Verificar si el Backend Está Funcionando

```bash
# Probar endpoint de health (agregado temporalmente)
curl http://localhost:3000/api/v1/activity-logs/health
```

**Resultado Esperado:**
```json
{
  "status": "ok",
  "message": "Activity logs service is working",
  "totalLogs": 5,
  "recentLogs": [...],
  "timestamp": "2025-12-11T18:38:00.000Z"
}
```

**Si falla:** El servicio tiene un error interno.

### Paso 2: Verificar Autenticación

```bash
# Probar con autenticación (reemplaza TOKEN con tu token real)
curl -H "Authorization: Bearer TOKEN" http://localhost:3000/api/v1/activity-logs/recent?limit=5
```

**Si retorna 401:** El token es inválido o expiró.  
**Si retorna datos:** La autenticación funciona, el problema está en el frontend.

### Paso 3: Verificar Datos en Base de Datos

Ejecutar en MySQL:
```sql
-- Ver si hay logs
SELECT COUNT(*) as total FROM activity_logs;

-- Ver los logs más recientes
SELECT * FROM activity_logs ORDER BY fecha DESC LIMIT 5;

-- Verificar estructura de la tabla
DESCRIBE activity_logs;
```

### Paso 4: Verificar Logs del Backend

Revisar la terminal donde corre `npm run start:dev` y buscar:
- Errores de TypeORM
- Errores de columnas no encontradas
- Errores de autenticación

---

## 🔧 Soluciones

### Solución 1: Hacer Endpoint `recent` Público (Temporal)

Si necesitas que funcione sin autenticación para desarrollo:

```typescript
@Controller('activity-logs')
export class ActivityLogsController {
    // Endpoint público para desarrollo
    @Get('recent')
    async getRecentLogs(@Query('limit') limit?: number) {
        return this.activityLogsService.getRecentLogs(limit || 20);
    }

    // Resto de endpoints con autenticación
    @UseGuards(JwtAuthGuard)
    @Get('audit')
    async getAuditLogs(...) { ... }
}
```

### Solución 2: Verificar Token en Frontend

Asegúrate de que el frontend esté enviando el token:

```typescript
// En tu servicio HTTP de Angular
getRecentLogs(limit: number = 20) {
  const token = localStorage.getItem('access_token');
  return this.http.get(`${this.apiUrl}/activity-logs/recent?limit=${limit}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
}
```

### Solución 3: Usar Interceptor HTTP

Mejor práctica - usar un interceptor para agregar el token automáticamente:

```typescript
// auth.interceptor.ts
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('access_token');
    
    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    
    return next.handle(req);
  }
}
```

### Solución 4: Verificar Mapeo de Columnas

Si hay error de columnas, verificar que la entidad tenga:

```typescript
@Column({
    name: 'tipo_accion',  // ← IMPORTANTE: mapeo a snake_case
    type: 'enum',
    enum: TipoAccion,
    default: TipoAccion.LEER
})
tipoAccion: TipoAccion;  // ← camelCase en TypeScript
```

---

## 🧪 Tests Rápidos

### Test 1: Endpoint de Health
```bash
curl http://localhost:3000/api/v1/activity-logs/health
```

### Test 2: Login y Obtener Token
```bash
# 1. Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"tu-password"}'

# 2. Copiar el access_token de la respuesta

# 3. Usar el token
curl -H "Authorization: Bearer TU_TOKEN_AQUI" \
  http://localhost:3000/api/v1/activity-logs/recent?limit=5
```

### Test 3: Verificar Base de Datos
```bash
# Desde la carpeta backend
node -e "
const mysql = require('mysql2/promise');
require('dotenv').config();
(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });
  const [rows] = await conn.query('SELECT COUNT(*) as total FROM activity_logs');
  console.log('Total logs en DB:', rows[0].total);
  const [recent] = await conn.query('SELECT * FROM activity_logs ORDER BY fecha DESC LIMIT 3');
  console.log('Logs recientes:', recent);
  await conn.end();
})();
"
```

---

## 📊 Checklist de Diagnóstico

- [ ] Backend está corriendo (`npm run start:dev`)
- [ ] No hay errores en la consola del backend
- [ ] Tabla `activity_logs` existe en la base de datos
- [ ] Tabla tiene datos (al menos algunos registros)
- [ ] Columnas están correctamente mapeadas
- [ ] Frontend está enviando token JWT
- [ ] Token JWT no ha expirado
- [ ] No hay errores 401 en la consola del navegador
- [ ] No hay errores de CORS
- [ ] Endpoint `/activity-logs/health` responde

---

## 🚨 Errores Comunes

### Error 1: "Unknown column 'tipoAccion'"
**Causa:** Mapeo incorrecto de columnas  
**Solución:** Ya corregido - la columna debe tener `name: 'tipo_accion'`

### Error 2: 401 Unauthorized
**Causa:** Token no enviado o inválido  
**Solución:** Verificar que el token se esté enviando en headers

### Error 3: 404 Not Found
**Causa:** Ruta incorrecta  
**Solución:** Verificar que la ruta sea `/api/v1/activity-logs/recent`

### Error 4: Array vacío []
**Causa:** No hay datos en la tabla  
**Solución:** Hacer login para generar algunos logs

---

## 📝 Próximos Pasos

1. **Ejecutar Test 1** (health check)
2. **Si falla:** Revisar logs del backend
3. **Si funciona:** Ejecutar Test 2 (con autenticación)
4. **Si Test 2 funciona:** El problema está en el frontend
5. **Si Test 2 falla:** El problema está en el backend

---

## 💡 Recomendación Inmediata

**Ejecuta este comando para diagnosticar:**

```bash
curl http://localhost:3000/api/v1/activity-logs/health
```

Comparte el resultado y podré darte una solución específica.

---

## 🔍 Información Adicional Necesaria

Para ayudarte mejor, necesito saber:

1. **¿Qué error ves en la consola del navegador?**
2. **¿Qué error ves en la consola del backend?**
3. **¿El usuario está autenticado?**
4. **¿Funcionaba antes y dejó de funcionar?**
5. **¿Es la primera vez que intentas acceder a los logs?**

---

**Fecha de Diagnóstico**: 11 de Diciembre de 2025  
**Estado**: Pendiente de verificación
