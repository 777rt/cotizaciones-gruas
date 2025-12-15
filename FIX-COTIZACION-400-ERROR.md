## 🔧 Fix: Error 400 al Crear Cotizaciones

### 🐛 Problema Identificado

**Error**: `400 Bad Request` al intentar crear una nueva cotización desde el formulario.

**Causa Raíz**: El formulario del frontend enviaba campos nuevos (`moneda`, `revision_precios`, `clausula_responsabilidad`, `clausula_penalizaciones`, `clausula_sustitucion`) que no estaban definidos en el DTO del backend, causando que la validación de class-validator rechazara la petición.

### ✅ Solución Aplicada

**Archivo modificado**: `backend/src/cotizaciones/dto/create-cotizacion.dto.ts`

**Cambios**:
```typescript
// Agregados al CreateCotizacionDto:

@IsOptional()
@IsString()
moneda?: string;

@IsOptional()
@IsBoolean()
revision_precios?: boolean;

@IsOptional()
@IsString()
clausula_responsabilidad?: string;

@IsOptional()
@IsString()
clausula_penalizaciones?: string;

@IsOptional()
@IsString()
clausula_sustitucion?: string;
```

### 🧪 Cómo Verificar el Fix

1. **Espera a que el backend se reinicie** (si está en modo watch)
   - Verás en la consola del backend: "Nest application successfully started"

2. **Recarga la página del formulario** en el navegador (F5)

3. **Intenta crear una nueva cotización**:
   - Selecciona un cliente
   - Llena los campos requeridos (fechas, IVA, validez)
   - Haz clic en "Crear Cotización"

4. **Resultado esperado**:
   - ✅ La cotización se crea exitosamente
   - ✅ Navegas automáticamente a la vista de detalle
   - ✅ Los campos legales se guardan con sus valores por defecto

### 📝 Valores por Defecto de Campos Legales

Según la configuración en el frontend:
- **Moneda**: `'UF'`
- **Revisión de Precios**: `true`
- **Cláusulas**: Strings vacíos (se llenan con defaults del backend en `create()`)

### 🔍 Logging Mejorado

También se mejoró el logging de errores en el frontend para mostrar detalles específicos de validación:

```typescript
// Ahora muestra:
console.error('Error details:', err.error);
console.error('Status:', err.status);

// Y presenta errores de validación de forma legible
if (Array.isArray(err.error.message)) {
    this.error = 'Errores de validación:\n' + err.error.message.join('\n');
}
```

### ⚠️ Si el Error Persiste

1. **Verifica que el backend se reinició**:
   ```bash
   # Deberías ver en la consola del backend:
   # "Nest application successfully started"
   ```

2. **Revisa la consola del navegador** (F12 > Console):
   - Busca "Error details:" para ver el mensaje específico del backend
   - Verifica que el DTO enviado incluye los campos correctos

3. **Verifica la base de datos**:
   - Asegúrate de que las columnas nuevas existen en la tabla `cotizaciones`
   - Si no existen, ejecuta las migraciones o habilita temporalmente `synchronize: true`

### 📊 Estado Actual

- ✅ **DTO Backend**: Actualizado con campos legales
- ✅ **Formulario Frontend**: Ya tenía los campos
- ✅ **Servicio Backend**: Ya maneja los defaults en `create()`
- ✅ **Logging**: Mejorado para debugging

---

**Fecha**: 2025-12-15  
**Issue**: Error 400 en creación de cotizaciones  
**Status**: ✅ RESUELTO
