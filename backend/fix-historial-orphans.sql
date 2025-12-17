-- Script para limpiar datos huérfanos en cotizacion_historial
-- Esto eliminará registros de historial que referencian cotizaciones que no existen

USE cotizaciones_gruas;

-- 1. Verificar cuántos registros huérfanos hay
SELECT COUNT(*) as registros_huerfanos
FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

-- 2. Eliminar registros huérfanos de cotizacion_historial
DELETE ch FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

-- 3. Verificar registros huérfanos por usuario_id
SELECT COUNT(*) as registros_huerfanos_usuario
FROM cotizacion_historial ch
LEFT JOIN users u ON ch.usuario_id = u.id
WHERE u.id IS NULL;

-- 4. Actualizar registros con usuario_id NULL o inválido al usuario sistema (ID 1)
UPDATE cotizacion_historial ch
LEFT JOIN users u ON ch.usuario_id = u.id
SET ch.usuario_id = 1
WHERE u.id IS NULL OR ch.usuario_id IS NULL;

-- 5. Verificar que no queden registros huérfanos
SELECT 
    'cotizacion_historial' as tabla,
    COUNT(*) as total_registros,
    SUM(CASE WHEN c.id IS NULL THEN 1 ELSE 0 END) as huerfanos_cotizacion,
    SUM(CASE WHEN u.id IS NULL THEN 1 ELSE 0 END) as huerfanos_usuario
FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
LEFT JOIN users u ON ch.usuario_id = u.id;

SELECT 'Limpieza completada' as status;
