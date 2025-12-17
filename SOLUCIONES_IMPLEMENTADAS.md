# SOLUCIONES IMPLEMENTADAS - API Backend

## Fecha: 2025-12-17

---

## 🔧 PROBLEMA 1: Error 500 al crear cotizaciones

### Causa
El frontend enviaba strings vacías (`""`) para campos numéricos opcionales, pero el DTO del backend esperaba números o `undefined`, causando errores de validación.

### Solución Implementada ✅
1. **Archivo modificado**: `backend/src/cotizaciones/dto/create-cotizacion.dto.ts`
2. **Cambios realizados**:
   - Agregado helper `TransformEmptyToUndefined()` que convierte strings vacías a `undefined`
   - Aplicado decorador `@TransformEmptyToUndefined()` a TODOS los campos numéricos opcionales (~50+ campos)
   - Esto incluye campos como:
     - `obra_id`, `iva`, `validez_dias`
     - Campos técnicos: `capacidad_grua`, `altura_maxima`, `alcance_maximo`, etc.
     - Campos de costos: `transporte_costo`, `montaje_costo`, `desmontaje_costo`, etc.
     - Tarifas: `tarifa_diaria`, `tarifa_semanal`, `tarifa_mensual`, etc.
     - Y muchos más...

### Código del Helper
```typescript
const TransformEmptyToUndefined = () => Transform(({ value }) => value === '' ? undefined : value);
```

### Ejemplo de uso
```typescript
@IsOptional()
@TransformEmptyToUndefined()  // ← Nuevo decorador
@IsNumber()
obra_id?: number;
```

---

## 🔧 PROBLEMA 2: Error de Foreign Key al iniciar backend

### Causa
TypeORM intentaba sincronizar la base de datos (`synchronize: true`) pero había conflictos con foreign keys en la tabla `cotizacion_historial`, posiblemente debido a:
- Registros huérfanos que referencian cotizaciones eliminadas
- Registros con `usuario_id` inválidos

### Solución Implementada ✅
1. **Archivo modificado**: `backend/src/config/database.config.ts`
2. **Cambios realizados**:
   ```typescript
   synchronize: false,  // Deshabilitado temporalmente
   logging: false,      // Reducir ruido en consola
   ```

### Solución Permanente (Opcional)
Si quieres limpiar los datos huérfanos y volver a habilitar `synchronize: true`:

1. **Opción A - Ejecutar SQL manualmente**:
   - Abre phpMyAdmin (http://localhost/phpmyadmin)
   - Selecciona base de datos `cotizaciones_gruas`
   - Ejecuta el SQL del archivo: `INSTRUCCIONES_FIX_DB.sql`

2. **Opción B - Mantener synchronize deshabilitado**:
   - Más seguro para producción
   - Usar migraciones para cambios de schema
   - Evita modificaciones accidentales de la BD

---

## 📋 ARCHIVOS CREADOS

1. **`backend/fix-historial-orphans.sql`**
   - Script SQL para limpiar datos huérfanos

2. **`INSTRUCCIONES_FIX_DB.sql`**
   - Instrucciones detalladas y SQL para ejecutar manualmente

---

## ✅ ESTADO ACTUAL

- ✅ Backend iniciando correctamente
- ✅ Validación de DTOs funcionando con transformación de strings vacías
- ✅ Base de datos conectada (synchronize deshabilitado)
- ✅ Frontend puede comunicarse con el backend

---

## 🧪 PRÓXIMOS PASOS PARA PROBAR

1. **Crear una cotización nueva**:
   - Ir a la sección de cotizaciones en el frontend
   - Llenar el formulario (puedes dejar campos numéricos vacíos)
   - Hacer clic en "Guardar"
   - **Resultado esperado**: La cotización se crea sin errores 500

2. **Verificar que los campos opcionales funcionan**:
   - Crear cotización sin llenar campos como `obra_id`, tarifas, etc.
   - Verificar que se guarda correctamente con valores `null` en la BD

---

## 🔍 DEBUGGING

Si aún hay problemas:

1. **Ver logs del backend**:
   ```bash
   # En la terminal donde corre npm start (backend)
   # Buscar errores en rojo
   ```

2. **Ver archivo de validación** (si existe):
   ```
   c:/Users/usuario3/Desktop/cotizaciones-gruas/validation_errors.log
   ```

3. **Verificar en la consola del navegador**:
   - Abrir DevTools (F12)
   - Ir a pestaña "Network"
   - Intentar crear cotización
   - Ver detalles de la petición POST a `/api/v1/cotizaciones`

---

## 📝 NOTAS IMPORTANTES

- **No eliminar** el decorador `@TransformEmptyToUndefined()` de los campos numéricos
- **Mantener** `synchronize: false` hasta limpiar datos huérfanos
- **Considerar** usar migraciones de TypeORM para cambios futuros de schema
- **Validar** que el usuario con ID 1 existe en la tabla `users` (usado como usuario sistema)

---

## 🆘 SOPORTE

Si necesitas más ayuda:
1. Revisa los archivos SQL creados
2. Verifica que el backend esté corriendo en http://localhost:3000
3. Comprueba que la base de datos `cotizaciones_gruas` existe y está accesible
