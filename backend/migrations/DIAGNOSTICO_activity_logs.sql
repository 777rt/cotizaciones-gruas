-- =====================================================
-- SCRIPT DE DIAGNÓSTICO: Verificar estado de activity_logs
-- =====================================================

-- 1. Ver TODAS las columnas actuales de activity_logs
SELECT 
    ORDINAL_POSITION as '#',
    COLUMN_NAME as 'Columna',
    DATA_TYPE as 'Tipo',
    COLUMN_TYPE as 'Tipo Completo',
    IS_NULLABLE as 'Nullable',
    COLUMN_DEFAULT as 'Default',
    COLUMN_COMMENT as 'Comentario'
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs'
AND TABLE_SCHEMA = DATABASE()
ORDER BY ORDINAL_POSITION;

-- 2. Ver TODOS los índices actuales
SHOW INDEX FROM activity_logs;

-- 3. Verificar columnas de observabilidad específicas
SELECT 
    CASE 
        WHEN COUNT(*) > 0 THEN CONCAT('✅ ', @columnname, ' existe')
        ELSE CONCAT('❌ ', @columnname, ' NO existe')
    END as 'Estado'
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs'
AND TABLE_SCHEMA = DATABASE()
AND COLUMN_NAME = 'trace_id';

-- 4. Resumen de columnas de observabilidad
SELECT 
    'trace_id' as columna,
    IF(COUNT(*) > 0, '✅ Existe', '❌ No existe') as estado
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'trace_id'
UNION ALL
SELECT 'span_id', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'span_id'
UNION ALL
SELECT 'parent_span_id', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'parent_span_id'
UNION ALL
SELECT 'severity', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'severity'
UNION ALL
SELECT 'event_type', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'event_type'
UNION ALL
SELECT 'quote_id', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'quote_id'
UNION ALL
SELECT 'tariff_version_id', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'tariff_version_id'
UNION ALL
SELECT 'client_rut', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'client_rut'
UNION ALL
SELECT 'duration', IF(COUNT(*) > 0, '✅ Existe', '❌ No existe')
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs' AND TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'duration';

-- 5. Contar total de columnas
SELECT 
    COUNT(*) as 'Total de columnas en activity_logs'
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs'
AND TABLE_SCHEMA = DATABASE();
