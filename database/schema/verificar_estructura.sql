-- =====================================================
-- SCRIPT DE VERIFICACIÓN PRE-INSTALACIÓN
-- Ejecuta este script ANTES de ejecutar cotizaciones_mariadb.sql
-- =====================================================

-- 1. Verificar que las tablas necesarias existen
SELECT 'Verificando tablas existentes...' AS paso;

SELECT 
    TABLE_NAME,
    'Existe' AS estado
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos')
ORDER BY TABLE_NAME;

-- 2. Verificar el tipo de dato del campo 'id' en cada tabla
SELECT 'Verificando tipos de datos de campos ID...' AS paso;

SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    COLUMN_TYPE,
    DATA_TYPE,
    CHARACTER_MAXIMUM_LENGTH
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos')
AND COLUMN_NAME = 'id'
ORDER BY TABLE_NAME;

-- 3. Verificar si hay índices en los campos 'id'
SELECT 'Verificando índices en campos ID...' AS paso;

SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    INDEX_TYPE
FROM INFORMATION_SCHEMA.STATISTICS
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos')
AND COLUMN_NAME = 'id'
ORDER BY TABLE_NAME;

-- =====================================================
-- RESULTADO ESPERADO:
-- =====================================================
-- Para que el script cotizaciones_mariadb.sql funcione correctamente:
-- 
-- 1. Las tres tablas deben existir: clientes, usuarios, equipos
-- 2. El campo 'id' debe ser CHAR(36) o VARCHAR(36) en todas las tablas
-- 3. Si el tipo es diferente (por ejemplo INT), necesitarás modificar
--    el script cotizaciones_mariadb.sql para que coincida
-- =====================================================
