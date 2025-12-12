-- Ver el ENGINE de cada tabla
SELECT 
    TABLE_NAME,
    ENGINE,
    TABLE_COLLATION,
    CREATE_OPTIONS
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos')
ORDER BY TABLE_NAME;

-- Ver detalles de las columnas ID
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    COLUMN_TYPE,
    IS_NULLABLE,
    COLUMN_KEY,
    EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'cotizaciones_gruas'
AND TABLE_NAME IN ('clientes', 'usuarios', 'equipos')
AND COLUMN_NAME = 'id'
ORDER BY TABLE_NAME;
