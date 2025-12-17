-- ============================================
-- SCRIPT CORREGIDO PARA LIMPIAR DATOS HUÉRFANOS
-- ============================================

USE cotizaciones_gruas;

-- Deshabilitar modo seguro temporalmente
SET SQL_SAFE_UPDATES = 0;

-- 1. Eliminar registros huérfanos de cotizacion_historial
DELETE ch FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

-- 2. Corregir usuario_id inválidos (tabla correcta: usuarios)
UPDATE cotizacion_historial ch
LEFT JOIN usuarios u ON ch.usuario_id = u.id
SET ch.usuario_id = 1
WHERE u.id IS NULL OR ch.usuario_id IS NULL;

-- 3. Verificar limpieza
SELECT 
    'Limpieza completada' as status,
    COUNT(*) as total_registros_historial
FROM cotizacion_historial;

-- Reactivar modo seguro
SET SQL_SAFE_UPDATES = 1;

SELECT '✅ SCRIPT COMPLETADO EXITOSAMENTE' as resultado;
