/**
 * INSTRUCCIONES PARA SOLUCIONAR EL ERROR DE FOREIGN KEY
 * ======================================================
 * 
 * El backend no puede iniciar debido a registros huérfanos en la tabla cotizacion_historial
 * que referencian cotizaciones o usuarios que no existen.
 * 
 * OPCIÓN 1: Ejecutar desde phpMyAdmin o MySQL Workbench
 * ------------------------------------------------------
 * 1. Abre phpMyAdmin (http://localhost/phpmyadmin)
 * 2. Selecciona la base de datos 'cotizaciones_gruas'
 * 3. Ve a la pestaña 'SQL'
 * 4. Copia y pega el siguiente código SQL
 * 5. Haz clic en 'Ejecutar'
 */

-- ============================================
-- SCRIPT SQL PARA LIMPIAR DATOS HUÉRFANOS
-- ============================================

USE cotizaciones_gruas;

-- Paso 1: Eliminar registros de historial que referencian cotizaciones inexistentes
DELETE ch FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

-- Paso 2: Actualizar registros con usuario_id inválido al usuario sistema (ID 1)
UPDATE cotizacion_historial ch
LEFT JOIN users u ON ch.usuario_id = u.id
SET ch.usuario_id = 1
WHERE u.id IS NULL OR ch.usuario_id IS NULL;

-- Paso 3: Verificar que todo esté limpio
SELECT 
    'Registros limpiados correctamente' as status,
    COUNT(*) as total_registros_historial
FROM cotizacion_historial;

/**
 * OPCIÓN 2: Deshabilitar temporalmente la sincronización automática
 * ------------------------------------------------------------------
 * Si prefieres no ejecutar el SQL, puedes deshabilitar temporalmente
 * la sincronización automática en el archivo:
 * backend/src/config/database.config.ts
 * 
 * Cambia:
 *   synchronize: true,
 * Por:
 *   synchronize: false,
 * 
 * Esto permitirá que el backend inicie sin intentar modificar la estructura
 * de la base de datos.
 */
