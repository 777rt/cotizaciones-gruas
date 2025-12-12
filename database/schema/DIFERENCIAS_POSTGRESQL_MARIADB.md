# Diferencias entre PostgreSQL y MariaDB - Módulo de Cotizaciones

## Resumen de Cambios

Este documento explica las diferencias entre el archivo original `cotizaciones.sql` (PostgreSQL) y la versión adaptada `cotizaciones_mariadb.sql` (MariaDB).

---

## 1. **Extensiones y UUIDs**

### PostgreSQL
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
id UUID PRIMARY KEY DEFAULT uuid_generate_v4()
```

### MariaDB
```sql
-- No requiere extensiones
id CHAR(36) PRIMARY KEY DEFAULT (UUID())
```

**Explicación**: MariaDB no soporta extensiones como PostgreSQL. Los UUIDs se manejan con `CHAR(36)` y la función nativa `UUID()`.

---

## 2. **Tipos de Datos**

| PostgreSQL | MariaDB | Notas |
|------------|---------|-------|
| `UUID` | `CHAR(36)` | UUIDs como cadenas de 36 caracteres |
| `SERIAL` | `INT AUTO_INCREMENT` | Números autoincrementales |
| `TIMESTAMP` | `DATETIME` | Fechas y horas |
| `JSONB` | `JSON` | MariaDB solo soporta JSON estándar |
| `BOOLEAN` | `BOOLEAN` (o `TINYINT(1)`) | Ambos soportan booleanos |

---

## 3. **Valores por Defecto**

### PostgreSQL
```sql
fecha_emision DATE NOT NULL DEFAULT CURRENT_DATE,
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
```

### MariaDB
```sql
fecha_emision DATE NOT NULL DEFAULT (CURRENT_DATE),
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

**Explicación**: 
- MariaDB requiere paréntesis para funciones en DEFAULT
- `ON UPDATE CURRENT_TIMESTAMP` actualiza automáticamente el campo

---

## 4. **Triggers**

### PostgreSQL
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_cotizaciones_updated_at
    BEFORE UPDATE ON cotizaciones
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

### MariaDB
```sql
-- No se necesita trigger para updated_at
-- Se maneja con: ON UPDATE CURRENT_TIMESTAMP

-- Para otros triggers:
DELIMITER $$
CREATE TRIGGER trigger_calcular_subtotal_item_insert
BEFORE INSERT ON cotizacion_items
FOR EACH ROW
BEGIN
    SET NEW.subtotal = ROUND(...);
END$$
DELIMITER ;
```

**Explicación**: 
- MariaDB no usa funciones separadas para triggers
- Se usa `DELIMITER` para definir bloques de código
- No se usa `RETURN` en triggers de MariaDB

---

## 5. **Comentarios en Tablas**

### PostgreSQL
```sql
COMMENT ON TABLE cotizaciones IS 'Tabla principal de cotizaciones';
COMMENT ON COLUMN cotizaciones.numero IS 'Número autoincremental';
```

### MariaDB
```sql
-- Los comentarios se eliminaron en la versión MariaDB
-- Alternativamente se pueden agregar así:
CREATE TABLE cotizaciones (
    id CHAR(36) PRIMARY KEY COMMENT 'Identificador único'
) COMMENT='Tabla principal de cotizaciones';
```

**Explicación**: MariaDB soporta comentarios pero con sintaxis diferente. Se eliminaron para simplificar.

---

## 6. **Índices Condicionales**

### PostgreSQL
```sql
CREATE INDEX idx_cotizaciones_deleted_at 
ON cotizaciones(deleted_at) 
WHERE deleted_at IS NULL;
```

### MariaDB
```sql
CREATE INDEX idx_cotizaciones_deleted_at 
ON cotizaciones(deleted_at);
-- No soporta WHERE en índices
```

**Explicación**: MariaDB no soporta índices parciales/condicionales.

---

## 7. **Vistas**

### PostgreSQL
```sql
CREATE OR REPLACE VIEW v_cotizaciones_resumen AS
SELECT ...
```

### MariaDB
```sql
CREATE OR REPLACE VIEW v_cotizaciones_resumen AS
SELECT ...
-- Sintaxis similar, pero algunas funciones cambian
```

**Diferencias en funciones**:
- PostgreSQL: `(c.fecha_vigencia - CURRENT_DATE) AS dias_hasta_vencimiento`
- MariaDB: `DATEDIFF(c.fecha_vigencia, CURRENT_DATE) AS dias_hasta_vencimiento`

---

## 8. **Motor de Almacenamiento y Charset**

### MariaDB (agregado)
```sql
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Explicación**: 
- `InnoDB` es el motor recomendado para transacciones
- `utf8mb4` soporta todos los caracteres Unicode, incluyendo emojis
- `utf8mb4_unicode_ci` es case-insensitive y soporta comparaciones Unicode

---

## 9. **Trigger para Generar Código Automático**

### PostgreSQL
```sql
CREATE OR REPLACE FUNCTION generar_codigo_cotizacion()
RETURNS TRIGGER AS $$
DECLARE
    anio INTEGER;
    contador INTEGER;
    nuevo_codigo VARCHAR(50);
BEGIN
    IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
        anio := EXTRACT(YEAR FROM CURRENT_DATE);
        SELECT COALESCE(MAX(numero), 0) + 1 INTO contador
        FROM cotizaciones
        WHERE EXTRACT(YEAR FROM fecha_emision) = anio;
        nuevo_codigo := 'COT-' || anio || '-' || LPAD(contador::TEXT, 4, '0');
        NEW.codigo := nuevo_codigo;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### MariaDB
**NOTA**: Este trigger fue eliminado en la versión MariaDB porque:
1. La lógica es compleja y mejor manejarla en la aplicación (NestJS)
2. MariaDB tiene limitaciones con triggers que modifican otras tablas
3. Es más fácil generar el código en el backend con control total

**Recomendación**: Implementar la generación de códigos en el servicio de NestJS.

---

## 10. **Constraints CHECK**

Ambos sistemas soportan `CHECK` constraints, pero:
- PostgreSQL: Soportado desde siempre
- MariaDB: Soportado desde la versión 10.2.1+

Si usas una versión antigua de MariaDB, algunos CHECK constraints pueden fallar.

---

## Instrucciones de Uso

### Para PostgreSQL
```bash
psql -U usuario -d nombre_bd -f cotizaciones.sql
```

### Para MariaDB
```bash
mysql -u usuario -p nombre_bd < cotizaciones_mariadb.sql
```

O desde MySQL Workbench/phpMyAdmin:
1. Abrir el archivo `cotizaciones_mariadb.sql`
2. Ejecutar el script completo

---

## Verificación Post-Instalación

Después de ejecutar el script, verifica que todo se creó correctamente:

```sql
-- Ver todas las tablas
SHOW TABLES;

-- Ver estructura de una tabla
DESCRIBE cotizaciones;

-- Ver triggers
SHOW TRIGGERS;

-- Ver vistas
SHOW FULL TABLES WHERE TABLE_TYPE LIKE 'VIEW';

-- Ver índices de una tabla
SHOW INDEX FROM cotizaciones;
```

---

## Notas Importantes

1. **Asegúrate de que las tablas referenciadas existan**:
   - `clientes`
   - `proyectos`
   - `users`
   - `equipos`

2. **Versión de MariaDB**: Se recomienda MariaDB 10.5+ para mejor compatibilidad.

3. **Backup**: Siempre haz un backup antes de ejecutar scripts en producción.

4. **Foreign Keys**: Asegúrate de que las tablas referenciadas tengan los campos correctos con el tipo `CHAR(36)` para UUIDs.

---

## Próximos Pasos

1. Ejecutar `cotizaciones_mariadb.sql` en tu base de datos
2. Verificar que todas las tablas se crearon correctamente
3. Actualizar las entidades de NestJS para usar UUIDs como `string` en lugar de tipo `UUID`
4. Implementar la generación de códigos de cotización en el servicio de NestJS
5. Probar las operaciones CRUD básicas
