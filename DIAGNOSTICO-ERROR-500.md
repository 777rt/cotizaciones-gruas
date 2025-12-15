## 🔍 Diagnóstico Error 500 - Pasos para Identificar el Problema

### El Error
```
POST http://localhost:3000/api/v1/cotizaciones 500 (Internal Server Error)
{statusCode: 500, message: 'Internal server error'}
```

### 🎯 Cómo Encontrar la Causa

#### 1. **Ver el Log del Backend (MUY IMPORTANTE)**

En la terminal donde está corriendo el backend (`npm start`), deberías ver un error detallado. Busca algo como:

```
[Nest] ERROR [ExceptionsHandler] ...
QueryFailedError: ...
TypeError: ...
```

**Por favor, copia TODO el mensaje de error que aparece en la consola del backend.**

#### 2. **Posibles Causas Comunes**

##### A. Columnas Faltantes en BD
Si ves un error como:
```
QueryFailedError: Unknown column 'moneda' in 'field list'
```

**Solución**: Las columnas NO se agregaron a la base de datos. Debes ejecutar el script SQL manualmente.

##### B. Relación con Usuario No Encontrada
Si ves un error como:
```
EntityNotFound: Could not find any entity of type "User" matching: 1
```

**Solución**: El usuario con ID 1 no existe. Necesitas crear un usuario o cambiar el ID.

##### C. Error de Validación Interna
Si ves un error de validación o tipo de datos.

**Solución**: Depende del error específico.

### 📝 Información Necesaria

Para ayudarte a resolver esto, necesito que me proporciones:

1. ✅ **El error completo de la consola del backend**
2. ✅ **Confirmación de que ejecutaste el script SQL** para agregar las columnas
3. ✅ **El resultado de esta consulta en MySQL**:
   ```sql
   USE cotizaciones_gruas;
   DESCRIBE cotizaciones;
   ```

### 🔧 Verificación Rápida

Ejecuta esto en MySQL/phpMyAdmin:

```sql
USE cotizaciones_gruas;

-- Verificar que las columnas existen
SELECT COUNT(*) as columnas_legales
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'cotizaciones_gruas' 
  AND TABLE_NAME = 'cotizaciones'
  AND COLUMN_NAME IN ('moneda', 'revision_precios', 'clausula_responsabilidad', 'clausula_penalizaciones', 'clausula_sustitucion');
```

**Resultado esperado**: `columnas_legales: 5`

Si el resultado es **0**, significa que las columnas NO están en la base de datos y debes ejecutar el script SQL.

### 🚨 Acción Inmediata

**Por favor, revisa la terminal del backend y comparte el error completo que aparece ahí.**

Sin ver el error específico del backend, no puedo determinar la causa exacta del problema.

---

**Esperando**: Log de error del backend
