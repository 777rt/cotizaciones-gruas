-- Script completo para agregar TODAS las columnas faltantes
USE cotizaciones_gruas;

-- Columnas legales
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS moneda VARCHAR(10) DEFAULT 'UF';
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS revision_precios TINYINT(1) DEFAULT 1;
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS clausula_responsabilidad TEXT;
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS clausula_penalizaciones TEXT;
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS clausula_sustitucion TEXT;
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS fecha_vencimiento_inspeccion_oca DATE;

-- Columna version (faltante)
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS version INT DEFAULT 1;

-- Verificar
SELECT 'Todas las columnas agregadas exitosamente' AS resultado;
