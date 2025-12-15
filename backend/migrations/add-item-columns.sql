-- Agregar columnas faltantes a cotizacion_items
USE cotizaciones_gruas;

-- Columnas de cost engineering para items
ALTER TABLE cotizacion_items ADD COLUMN IF NOT EXISTS es_mensual TINYINT(1) DEFAULT 0;
ALTER TABLE cotizacion_items ADD COLUMN IF NOT EXISTS detalle_rentabilidad TEXT;

-- Verificar
SELECT 'Columnas de items agregadas exitosamente' AS resultado;
