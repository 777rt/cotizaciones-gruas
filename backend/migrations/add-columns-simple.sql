-- Script simplificado para MariaDB/MySQL
-- Agregar columnas de cláusulas legales a la tabla cotizaciones

USE cotizaciones_gruas;

-- Agregar columnas una por una para evitar errores de sintaxis
ALTER TABLE cotizaciones ADD COLUMN moneda VARCHAR(10) DEFAULT 'UF';
ALTER TABLE cotizaciones ADD COLUMN revision_precios TINYINT(1) DEFAULT 1;
ALTER TABLE cotizaciones ADD COLUMN clausula_responsabilidad TEXT;
ALTER TABLE cotizaciones ADD COLUMN clausula_penalizaciones TEXT;
ALTER TABLE cotizaciones ADD COLUMN clausula_sustitucion TEXT;
ALTER TABLE cotizaciones ADD COLUMN fecha_vencimiento_inspeccion_oca DATE;

-- Verificar que se agregaron
SELECT 'Columnas agregadas exitosamente' AS resultado;
SHOW COLUMNS FROM cotizaciones LIKE '%clausula%';
SHOW COLUMNS FROM cotizaciones LIKE 'moneda';
SHOW COLUMNS FROM cotizaciones LIKE 'revision_precios';
