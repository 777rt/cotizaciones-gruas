# 🚀 Instrucciones de Instalación - Módulo de Cotizaciones

## ⚠️ IMPORTANTE: Sigue estos pasos en orden

---

## Paso 1: Verificar Estructura de Tablas Existentes

Antes de ejecutar el script principal, necesitas verificar que tus tablas existentes sean compatibles.

### En MySQL Workbench:

1. Abre el archivo `verificar_estructura.sql`
2. Ejecuta el script completo (⚡ botón del rayo)
3. Revisa los resultados

### Qué buscar en los resultados:

**Resultado esperado:**
```
TABLE_NAME  | COLUMN_TYPE | DATA_TYPE | CHARACTER_MAXIMUM_LENGTH
------------|-------------|-----------|-------------------------
clientes    | char(36)    | char      | 36
equipos     | char(36)    | char      | 36
usuarios    | char(36)    | char      | 36
```

**⚠️ Si tus campos `id` son de tipo INT o BIGINT:**

Necesitarás modificar el script `cotizaciones_mariadb.sql`. Busca y reemplaza:
- `CHAR(36)` → `INT` (o el tipo que uses)
- `DEFAULT (UUID())` → `AUTO_INCREMENT` (solo para el campo `id` de cotizaciones)

---

## Paso 2: Ejecutar el Script Principal

Una vez verificado que todo es compatible:

### En MySQL Workbench:

1. Abre el archivo `cotizaciones_mariadb.sql`
2. **NO ejecutes todo de una vez** - ejecuta por secciones
3. Sigue este orden:

#### Sección 1: Tablas
```sql
-- Ejecuta desde línea 10 hasta línea 332
-- Esto crea todas las tablas
```

Si hay algún error, **detente** y revisa el mensaje. Los errores más comunes son:
- **Error 1005 (Foreign Key)**: El tipo de dato no coincide con la tabla referenciada
- **Error 1050 (Table exists)**: La tabla ya existe, puedes ignorar o hacer DROP TABLE primero

#### Sección 2: Triggers
```sql
-- Ejecuta desde línea 338 hasta línea 478
-- Esto crea los triggers
```

**IMPORTANTE**: Los triggers usan `DELIMITER $$`. En Workbench, ejecuta cada trigger individualmente.

#### Sección 3: Vistas
```sql
-- Ejecuta desde línea 484 hasta el final
-- Esto crea las vistas
```

---

## Paso 3: Verificar la Instalación

Ejecuta estos comandos para verificar que todo se creó correctamente:

```sql
-- Ver todas las tablas
SHOW TABLES LIKE 'cotizacion%';

-- Deberías ver:
-- cotizaciones
-- cotizacion_items
-- cotizacion_historial
-- cotizacion_comentarios
-- cotizacion_documentos
-- cotizacion_versiones

-- Ver los triggers
SHOW TRIGGERS WHERE `Table` LIKE 'cotizacion%';

-- Deberías ver 6 triggers

-- Ver las vistas
SHOW FULL TABLES WHERE TABLE_TYPE LIKE 'VIEW' AND Tables_in_cotizaciones_gruas LIKE 'v_cotizacion%';

-- Deberías ver:
-- v_cotizaciones_resumen
-- v_cotizacion_items_detalle
```

---

## Paso 4: Probar la Instalación

Ejecuta este script de prueba para asegurarte de que todo funciona:

```sql
-- Insertar una cotización de prueba
INSERT INTO cotizaciones (
    codigo,
    fecha_vigencia,
    cliente_id,
    creado_por_id
) VALUES (
    'COT-TEST-0001',
    DATE_ADD(CURRENT_DATE, INTERVAL 30 DAY),
    (SELECT id FROM clientes LIMIT 1),
    (SELECT id FROM usuarios LIMIT 1)
);

-- Verificar que se creó
SELECT * FROM cotizaciones WHERE codigo = 'COT-TEST-0001';

-- Insertar un ítem de prueba
INSERT INTO cotizacion_items (
    cotizacion_id,
    descripcion,
    unidad,
    cantidad,
    precio_unitario
) VALUES (
    (SELECT id FROM cotizaciones WHERE codigo = 'COT-TEST-0001'),
    'Servicio de grúa - Prueba',
    'día',
    5,
    100000
);

-- Verificar que el subtotal se calculó automáticamente
SELECT * FROM cotizacion_items WHERE cotizacion_id = (
    SELECT id FROM cotizaciones WHERE codigo = 'COT-TEST-0001'
);

-- Verificar que los totales de la cotización se actualizaron
SELECT codigo, subtotal, total FROM cotizaciones WHERE codigo = 'COT-TEST-0001';

-- Limpiar datos de prueba
DELETE FROM cotizaciones WHERE codigo = 'COT-TEST-0001';
```

---

## 🔧 Solución de Problemas Comunes

### Error 1005: Foreign Key Constraint

**Causa**: El tipo de dato no coincide entre las tablas.

**Solución**:
1. Verifica el tipo de dato del campo `id` en las tablas `clientes`, `usuarios` y `equipos`
2. Si es `INT`, cambia todos los `CHAR(36)` por `INT` en el script
3. Si es `VARCHAR(36)`, cambia `CHAR(36)` por `VARCHAR(36)`

### Error 1064: Syntax Error en DELIMITER

**Causa**: MySQL Workbench a veces tiene problemas con DELIMITER.

**Solución**:
1. Ejecuta cada trigger individualmente
2. O copia el contenido del trigger (sin DELIMITER) y ejecútalo directamente

### Error 1050: Table Already Exists

**Causa**: Ya ejecutaste el script antes.

**Solución**:
```sql
-- Eliminar todas las tablas (¡CUIDADO! Esto borra todos los datos)
DROP TABLE IF EXISTS cotizacion_versiones;
DROP TABLE IF EXISTS cotizacion_documentos;
DROP TABLE IF EXISTS cotizacion_comentarios;
DROP TABLE IF EXISTS cotizacion_historial;
DROP TABLE IF EXISTS cotizacion_items;
DROP TABLE IF EXISTS cotizaciones;

-- Luego vuelve a ejecutar el script
```

### Las vistas no funcionan

**Causa**: La tabla `proyectos` no existe y está comentada.

**Solución**: Esto es normal. Las vistas funcionarán, pero los campos `obra_id` y `obra_nombre` no estarán disponibles hasta que crees la tabla `proyectos`.

---

## 📝 Notas Adicionales

### Sobre el campo `obra_id`

El campo `obra_id` en la tabla `cotizaciones` está disponible, pero **no tiene foreign key** porque la tabla `proyectos` no existe. Cuando crees la tabla `proyectos`:

1. Abre `cotizaciones_mariadb.sql`
2. Busca la línea 53-56 (está comentada)
3. Ejecuta este comando:

```sql
ALTER TABLE cotizaciones
ADD CONSTRAINT fk_cotizacion_obra 
FOREIGN KEY (obra_id) 
REFERENCES proyectos(id) 
ON DELETE SET NULL 
ON UPDATE CASCADE;
```

### Sobre la generación de códigos

El código de cotización (ej: `COT-2025-0001`) **no se genera automáticamente** en MariaDB. Deberás implementar esta lógica en tu backend (NestJS).

Ejemplo de lógica en NestJS:
```typescript
async generarCodigoCotizacion(): Promise<string> {
  const anio = new Date().getFullYear();
  const ultimaCotizacion = await this.cotizacionRepository
    .createQueryBuilder('c')
    .where('YEAR(c.fecha_emision) = :anio', { anio })
    .orderBy('c.numero', 'DESC')
    .getOne();
  
  const contador = (ultimaCotizacion?.numero || 0) + 1;
  return `COT-${anio}-${contador.toString().padStart(4, '0')}`;
}
```

---

## ✅ Checklist Final

- [ ] Ejecuté `verificar_estructura.sql` y verifiqué los tipos de datos
- [ ] Ejecuté `cotizaciones_mariadb.sql` por secciones sin errores
- [ ] Verifiqué que se crearon 6 tablas
- [ ] Verifiqué que se crearon 6 triggers
- [ ] Verifiqué que se crearon 2 vistas
- [ ] Ejecuté el script de prueba y funcionó correctamente
- [ ] Limpié los datos de prueba

---

## 🆘 ¿Necesitas Ayuda?

Si encuentras algún error que no puedes resolver:

1. Copia el mensaje de error completo
2. Indica en qué línea del script ocurrió
3. Comparte el resultado de `verificar_estructura.sql`

¡Estoy aquí para ayudarte! 🚀
