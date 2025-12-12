# 🚀 Script de Instalación - Módulo de Cotizaciones

## ⚠️ IMPORTANTE: Leer antes de ejecutar

Este script instalará todas las tablas necesarias para el módulo de cotizaciones.

**Requisitos:**
- MariaDB/MySQL instalado
- Base de datos `cotizaciones_gruas` creada
- Usuario con permisos de CREATE, ALTER, DROP

---

## 📋 Orden de Ejecución

### **Paso 1: Crear tabla de proyectos**

```bash
mysql -u root -p cotizaciones_gruas < database/schema/proyectos.sql
```

### **Paso 2: Crear tablas de cotizaciones**

```bash
mysql -u root -p cotizaciones_gruas < database/schema/cotizaciones_mariadb_INT.sql
```

### **Paso 3: Crear tablas de precios**

```bash
mysql -u root -p cotizaciones_gruas < database/schema/modulo_precios.sql
```

### **Paso 4: Crear vistas**

```bash
mysql -u root -p cotizaciones_gruas < database/schema/vistas_corregidas.sql
```

---

## 🔍 Verificación

Después de ejecutar los scripts, verifica que las tablas se crearon correctamente:

```sql
USE cotizaciones_gruas;

-- Ver todas las tablas
SHOW TABLES;

-- Verificar estructura de cotizaciones
DESCRIBE cotizaciones;
DESCRIBE cotizacion_items;
DESCRIBE cotizacion_comentarios;
DESCRIBE cotizacion_historial;
DESCRIBE cotizacion_versiones;
DESCRIBE cotizacion_documentos;

-- Verificar tabla de proyectos
DESCRIBE proyectos;
DESCRIBE proyecto_historial;

-- Verificar tablas de precios
DESCRIBE equipos_precios;
DESCRIBE clientes_listas_precios;
DESCRIBE clientes_precios_especificos;

-- Ver vistas creadas
SHOW FULL TABLES WHERE Table_type = 'VIEW';
```

---

## 🧹 Limpieza (Si necesitas empezar de cero)

**⚠️ ADVERTENCIA: Esto eliminará TODAS las tablas del módulo de cotizaciones**

```bash
mysql -u root -p cotizaciones_gruas < database/schema/limpiar_todo.sql
```

---

## 🐛 Solución de Problemas

### **Error: Foreign key constraint fails**

Si obtienes errores de foreign keys, verifica que las tablas referenciadas existan:

```sql
-- Verificar que existen las tablas base
SELECT TABLE_NAME 
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cotizaciones_gruas' 
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos');
```

### **Error: Column 'id' has different types**

Verifica que los tipos de ID sean consistentes:

```sql
-- Ver tipo de ID en clientes
SELECT COLUMN_NAME, COLUMN_TYPE 
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'cotizaciones_gruas' 
AND TABLE_NAME = 'clientes' 
AND COLUMN_NAME = 'id';

-- Ver tipo de ID en usuarios
SELECT COLUMN_NAME, COLUMN_TYPE 
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'cotizaciones_gruas' 
AND TABLE_NAME = 'usuarios' 
AND COLUMN_NAME = 'id';
```

### **Error: Table already exists**

Si las tablas ya existen, puedes:

1. **Eliminarlas primero** (perderás los datos):
   ```bash
   mysql -u root -p cotizaciones_gruas < database/schema/limpiar_todo.sql
   ```

2. **O modificar el script** para usar `CREATE TABLE IF NOT EXISTS`

---

## ✅ Checklist Post-Instalación

- [ ] Todas las tablas creadas sin errores
- [ ] Foreign keys funcionando correctamente
- [ ] Vistas creadas y accesibles
- [ ] Triggers funcionando (si aplica)
- [ ] Backend compila sin errores
- [ ] Endpoints de API responden correctamente

---

## 🔄 Actualizar Backend

Después de instalar las tablas, asegúrate de:

1. **Compilar el backend:**
   ```bash
   cd backend
   npm run build
   ```

2. **Iniciar el servidor:**
   ```bash
   npm run start:dev
   ```

3. **Verificar que el módulo carga:**
   Revisa los logs del servidor para confirmar que `CotizacionesModule` se cargó correctamente.

---

## 📊 Datos de Prueba (Opcional)

Si quieres crear datos de prueba:

```sql
-- Insertar una cotización de prueba
INSERT INTO cotizaciones (
    codigo, numero, cliente_id, fecha_emision, fecha_vigencia,
    estado, subtotal, total, iva, creado_por_id
) VALUES (
    'COT-2025-0001', 1, 1, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY),
    'borrador', 0, 0, 19, 1
);

-- Verificar
SELECT * FROM cotizaciones;
```

---

**Última actualización**: 12/12/2025  
**Versión**: 1.0
