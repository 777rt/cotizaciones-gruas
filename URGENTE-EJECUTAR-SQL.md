## 🚨 SOLUCIÓN URGENTE - Error de SQL en MariaDB

### El Problema
TypeORM con `synchronize: true` está generando SQL inválido para MariaDB, causando errores de sintaxis.

### ✅ Solución Inmediata

**DEBES ejecutar el script SQL manualmente en tu base de datos:**

#### Opción 1: phpMyAdmin (MÁS FÁCIL)

1. **Abre phpMyAdmin** en tu navegador (generalmente `http://localhost/phpmyadmin`)
2. **Selecciona la base de datos** `cotizaciones_gruas` en el panel izquierdo
3. **Haz clic en la pestaña "SQL"**
4. **Copia y pega este código**:

```sql
USE cotizaciones_gruas;

ALTER TABLE cotizaciones ADD COLUMN moneda VARCHAR(10) DEFAULT 'UF';
ALTER TABLE cotizaciones ADD COLUMN revision_precios TINYINT(1) DEFAULT 1;
ALTER TABLE cotizaciones ADD COLUMN clausula_responsabilidad TEXT;
ALTER TABLE cotizaciones ADD COLUMN clausula_penalizaciones TEXT;
ALTER TABLE cotizaciones ADD COLUMN clausula_sustitucion TEXT;
ALTER TABLE cotizaciones ADD COLUMN fecha_vencimiento_inspeccion_oca DATE;
```

5. **Haz clic en "Continuar" o "Go"**
6. **Deberías ver**: "6 consultas ejecutadas correctamente"

#### Opción 2: Línea de Comandos MySQL

```bash
mysql -u root -p cotizaciones_gruas < c:\Users\usuario3\Desktop\cotizaciones-gruas\backend\migrations\add-columns-simple.sql
```

(Te pedirá la contraseña de MySQL, si tienes una)

#### Opción 3: MySQL Workbench

1. Abre MySQL Workbench
2. Conecta a tu servidor local
3. Abre el archivo `backend/migrations/add-columns-simple.sql`
4. Ejecuta el script (botón de rayo ⚡)

### 📋 Después de Ejecutar el Script SQL

1. **Reinicia el backend**:
   ```powershell
   cd c:\Users\usuario3\Desktop\cotizaciones-gruas\backend
   npm start
   ```

2. **El backend debería iniciar SIN ERRORES**

3. **Prueba crear una cotización** desde el frontend

### 🔍 Verificar que Funcionó

En phpMyAdmin o MySQL:

```sql
USE cotizaciones_gruas;
DESCRIBE cotizaciones;
```

Deberías ver estas columnas nuevas:
- ✅ `moneda` (varchar(10))
- ✅ `revision_precios` (tinyint(1))
- ✅ `clausula_responsabilidad` (text)
- ✅ `clausula_penalizaciones` (text)
- ✅ `clausula_sustitucion` (text)
- ✅ `fecha_vencimiento_inspeccion_oca` (date)

### ⚠️ Si las Columnas Ya Existen

Si ves un error como "Duplicate column name", significa que las columnas ya están creadas. En ese caso:

1. **Simplemente reinicia el backend**
2. **Debería funcionar directamente**

### 📄 Archivos Creados

- `backend/migrations/add-columns-simple.sql` - Script SQL simplificado
- Este archivo de instrucciones

---

**IMPORTANTE**: He deshabilitado `synchronize: true` porque estaba causando errores de SQL. Ahora DEBES agregar las columnas manualmente ejecutando el script SQL.

**Estado Actual**:
- ❌ Backend NO puede iniciar (error de SQL)
- ✅ Script SQL listo para ejecutar
- ⏳ **ACCIÓN REQUERIDA**: Ejecutar script SQL en la base de datos
