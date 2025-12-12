-- =====================================================
-- SCRIPT PARA ELIMINAR TODO EL MÓDULO DE COTIZACIONES
-- =====================================================
-- ADVERTENCIA: Esto eliminará TODAS las tablas de cotizaciones
-- y TODOS los datos que contengan

-- Desactivar verificación de foreign keys temporalmente
SET FOREIGN_KEY_CHECKS = 0;

-- Eliminar vistas primero
DROP VIEW IF EXISTS v_cotizaciones_resumen;
DROP VIEW IF EXISTS v_cotizacion_items_detalle;

-- Eliminar tablas en orden (de dependientes a principales)
DROP TABLE IF EXISTS cotizacion_versiones;
DROP TABLE IF EXISTS cotizacion_documentos;
DROP TABLE IF EXISTS cotizacion_comentarios;
DROP TABLE IF EXISTS cotizacion_historial;
DROP TABLE IF EXISTS cotizacion_items;
DROP TABLE IF EXISTS cotizaciones;

-- Eliminar tablas de prueba si existen
DROP TABLE IF EXISTS cotizaciones_test;
DROP TABLE IF EXISTS cotizaciones_test2;
DROP TABLE IF EXISTS cotizaciones_test_final;

-- Reactivar verificación de foreign keys
SET FOREIGN_KEY_CHECKS = 1;

-- Verificar que se eliminaron
SHOW TABLES LIKE 'cotizacion%';

-- Si no aparece nada, significa que se eliminaron correctamente
