-- Información detallada de las columnas ID
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    COLUMN_TYPE,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_KEY,
    EXTRA,
    COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos')
AND COLUMN_NAME = 'id';

-- Información del ENGINE de cada tabla
SELECT 
    TABLE_NAME,
    ENGINE,
    TABLE_COLLATION
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos');

-- Ver todos los índices
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    NON_UNIQUE,
    INDEX_TYPE
FROM INFORMATION_SCHEMA.STATISTICS
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos')
ORDER BY TABLE_NAME, INDEX_NAME;
