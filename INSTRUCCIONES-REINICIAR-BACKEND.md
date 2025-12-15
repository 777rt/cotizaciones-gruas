## ⚡ INSTRUCCIONES URGENTES - Reiniciar Backend

### 🎯 Objetivo
Reiniciar el backend para que TypeORM cree las columnas faltantes en la base de datos.

### 📋 Pasos a Seguir

#### 1. **Detener el Backend Actual**

En la terminal donde está corriendo el backend (donde dice `npm start`):

1. Presiona **`Ctrl + C`** para detener el servidor
2. Espera a que se detenga completamente (verás el prompt de nuevo)

#### 2. **Verificar que el Puerto esté Libre**

Ejecuta este comando para asegurarte de que no haya procesos en el puerto 3000:

**Windows PowerShell:**
```powershell
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -Property State, OwningProcess
```

Si hay algún proceso, puedes matarlo con:
```powershell
Stop-Process -Id <PROCESS_ID> -Force
```

O simplemente reinicia todas las instancias de Node:
```powershell
taskkill /F /IM node.exe
```

#### 3. **Iniciar el Backend Nuevamente**

```bash
cd c:\Users\usuario3\Desktop\cotizaciones-gruas\backend
npm start
```

#### 4. **Verificar que Inició Correctamente**

Deberías ver en la consola:
```
[Nest] INFO [NestFactory] Starting Nest application...
[Nest] INFO [InstanceLoader] TypeOrmModule dependencies initialized
[Nest] INFO [InstanceLoader] DatabaseModule dependencies initialized
...
[Nest] INFO [NestApplication] Nest application successfully started
```

**IMPORTANTE**: Con `synchronize: true`, TypeORM mostrará las consultas SQL que ejecuta para crear/modificar tablas. Esto es normal.

#### 5. **Probar Crear una Cotización**

1. Ve al frontend: `http://localhost:4200`
2. Navega a **Cotizaciones > Nueva Cotización**
3. Llena el formulario
4. Haz clic en **"Crear Cotización"**

**Resultado esperado**: ✅ La cotización se crea sin error 400

#### 6. **IMPORTANTE: Volver a Deshabilitar Synchronize**

Una vez que confirmes que funciona:

1. **Detén el backend** (Ctrl+C)
2. **Edita** `backend/src/config/database.config.ts`:
   ```typescript
   synchronize: false, // Volver a false para seguridad
   ```
3. **Reinicia el backend**

### ⚠️ Si Sigues Teniendo Problemas

Si después de estos pasos aún tienes error 400:

1. **Abre la consola del navegador** (F12)
2. **Busca el error detallado** en la pestaña Console
3. **Copia el mensaje completo** que aparece en `Error details:`
4. **Compártelo** para diagnosticar el problema específico

### 🔍 Verificación Manual de Columnas (Opcional)

Si quieres verificar que las columnas se crearon, ejecuta en MySQL:

```sql
USE cotizaciones_gruas;
DESCRIBE cotizaciones;
```

Busca estas columnas:
- ✅ `moneda`
- ✅ `revision_precios`
- ✅ `clausula_responsabilidad`
- ✅ `clausula_penalizaciones`
- ✅ `clausula_sustitucion`

---

**Estado Actual**: 
- ✅ Código backend corregido
- ✅ Código frontend corregido
- ✅ `synchronize: true` habilitado
- ⏳ **PENDIENTE**: Reiniciar backend para crear columnas
