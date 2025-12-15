## 🔧 Solución al Error 400 - Columnas Faltantes en Base de Datos

### 🐛 Problema

El error 400 persiste porque las columnas nuevas (`moneda`, `revision_precios`, `clausula_responsabilidad`, `clausula_penalizaciones`, `clausula_sustitucion`) **no existen en la tabla `cotizaciones`** de la base de datos.

### ✅ Solución Rápida (Opción 1 - RECOMENDADA)

**Habilitar temporalmente la sincronización automática de TypeORM:**

1. **Detén el servidor backend** (Ctrl+C en la terminal del backend)

2. **Edita el archivo** `backend/src/config/database.config.ts`:
   ```typescript
   synchronize: true,  // Cambiar de false a true
   ```

3. **Reinicia el servidor backend**:
   ```bash
   npm start
   ```

4. **TypeORM creará automáticamente las columnas faltantes**

5. **Verifica en la consola del backend** que no haya errores

6. **Prueba crear una cotización** desde el frontend

7. **IMPORTANTE: Vuelve a cambiar `synchronize` a `false`** después de verificar que funciona:
   ```typescript
   synchronize: false,  // Volver a false para producción
   ```

### ✅ Solución Manual (Opción 2)

Si prefieres no usar `synchronize: true`, ejecuta el script SQL manualmente:

1. **Abre tu cliente MySQL** (phpMyAdmin, MySQL Workbench, o línea de comandos)

2. **Selecciona la base de datos** `cotizaciones_gruas`

3. **Ejecuta el script** `backend/migrations/add-legal-columns.sql`:

```sql
USE cotizaciones_gruas;

ALTER TABLE cotizaciones 
ADD COLUMN moneda VARCHAR(10) DEFAULT 'UF';

ALTER TABLE cotizaciones 
ADD COLUMN revision_precios BOOLEAN DEFAULT TRUE;

ALTER TABLE cotizaciones 
ADD COLUMN clausula_responsabilidad TEXT;

ALTER TABLE cotizaciones 
ADD COLUMN clausula_penalizaciones TEXT;

ALTER TABLE cotizaciones 
ADD COLUMN clausula_sustitucion TEXT;

ALTER TABLE cotizaciones 
ADD COLUMN fecha_vencimiento_inspeccion_oca DATE;
```

4. **Reinicia el servidor backend** (si estaba corriendo)

### 🔍 Verificar que las Columnas Existen

Ejecuta esta consulta en MySQL:

```sql
DESCRIBE cotizaciones;
```

Deberías ver las nuevas columnas:
- `moneda`
- `revision_precios`
- `clausula_responsabilidad`
- `clausula_penalizaciones`
- `clausula_sustitucion`
- `fecha_vencimiento_inspeccion_oca`

### ⚠️ Nota Importante sobre `synchronize`

**`synchronize: true`** es útil para desarrollo pero **NUNCA debe usarse en producción** porque:
- Puede eliminar datos existentes
- Puede modificar estructuras sin control
- No permite rollback

**Recomendación**: 
- Usa `synchronize: true` solo en desarrollo local
- Para producción, usa migraciones controladas
- Siempre haz backup antes de modificar el esquema

### 📝 Checklist de Verificación

- [ ] Columnas agregadas a la base de datos
- [ ] Backend reiniciado sin errores
- [ ] Formulario de cotización carga correctamente
- [ ] Se puede crear una cotización sin error 400
- [ ] Los campos legales se guardan correctamente
- [ ] `synchronize` vuelto a `false` (si se cambió)

### 🎯 Resultado Esperado

Después de aplicar cualquiera de las dos soluciones:

1. ✅ El formulario de cotización funciona
2. ✅ Las cotizaciones se crean sin error 400
3. ✅ Los campos legales se guardan en la base de datos
4. ✅ Puedes ver las cláusulas en el detalle de la cotización

---

**Fecha**: 2025-12-15  
**Issue**: Error 400 - Columnas faltantes en BD  
**Soluciones**: Synchronize temporal o Script SQL manual
