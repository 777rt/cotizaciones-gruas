/**
 * SCRIPT SQL PARA LIMPIAR DATOS HUÉRFANOS
 * Compatible con MySQL Safe Update Mode
 * ========================================
 * 
 * Ejecuta este script completo en MySQL Workbench o phpMyAdmin
 */

USE cotizaciones_gruas;

-- Deshabilitar temporalmente el modo seguro para este script
SET SQL_SAFE_UPDATES = 0;

-- ============================================
-- PASO 1: Verificar registros huérfanos
-- ============================================

SELECT 
    'ANTES DE LIMPIAR' as momento,
    COUNT(*) as total_registros_historial
FROM cotizacion_historial;

SELECT 
    'Registros huérfanos (cotizacion_id inválido)' as tipo,
    COUNT(*) as cantidad
FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

SELECT 
    'Registros huérfanos (usuario_id inválido)' as tipo,
    COUNT(*) as cantidad
FROM cotizacion_historial ch
LEFT JOIN users u ON ch.usuario_id = u.id
WHERE u.id IS NULL OR ch.usuario_id IS NULL;

-- ============================================
-- PASO 2: Eliminar registros huérfanos
-- ============================================

-- Eliminar registros que referencian cotizaciones inexistentes
DELETE ch FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

SELECT 'Registros con cotizacion_id inválido eliminados' as status;

-- ============================================
-- PASO 3: Corregir usuario_id inválidos
-- ============================================

-- Actualizar registros con usuario_id inválido al usuario sistema (ID 1)
UPDATE cotizacion_historial ch
LEFT JOIN users u ON ch.usuario_id = u.id
SET ch.usuario_id = 1
WHERE u.id IS NULL OR ch.usuario_id IS NULL;

SELECT 'Registros con usuario_id inválido corregidos' as status;

-- ============================================
-- PASO 4: Verificación final
-- ============================================

SELECT 
    'DESPUÉS DE LIMPIAR' as momento,
    COUNT(*) as total_registros_historial
FROM cotizacion_historial;

SELECT 
    'Verificación final - Registros huérfanos restantes' as tipo,
    COUNT(*) as cantidad
FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

SELECT 
    'Verificación final - Usuarios inválidos restantes' as tipo,
    COUNT(*) as cantidad
FROM cotizacion_historial ch
LEFT JOIN users u ON ch.usuario_id = u.id
WHERE u.id IS NULL;

-- ============================================
-- PASO 5: Restaurar modo seguro
-- ============================================

SET SQL_SAFE_UPDATES = 1;

SELECT '✅ LIMPIEZA COMPLETADA EXITOSAMENTE' as resultado;

/**
 * NOTA: Si el usuario con ID 1 no existe, primero ejecuta:
 * 
 * SELECT id, nombre, email FROM users ORDER BY id LIMIT 1;
 * 
 * Y usa ese ID en lugar de 1 en el UPDATE anterior.
 */
