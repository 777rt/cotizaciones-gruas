-- Script para agregar columnas de cláusulas legales a la tabla cotizaciones
-- Ejecutar este script en la base de datos cotizaciones_gruas

USE cotizaciones_gruas;

-- Agregar columna moneda
ALTER TABLE cotizaciones 
ADD COLUMN IF NOT EXISTS moneda VARCHAR(10) DEFAULT 'UF' COMMENT 'Moneda de la cotización (CLP, UF, USD)';

-- Agregar columna revision_precios
ALTER TABLE cotizaciones 
ADD COLUMN IF NOT EXISTS revision_precios BOOLEAN DEFAULT TRUE COMMENT 'Indica si está sujeto a revisión de precios';

-- Agregar columna clausula_responsabilidad
ALTER TABLE cotizaciones 
ADD COLUMN IF NOT EXISTS clausula_responsabilidad TEXT COMMENT 'Cláusula de responsabilidad por daños y pérdidas';

-- Agregar columna clausula_penalizaciones
ALTER TABLE cotizaciones 
ADD COLUMN IF NOT EXISTS clausula_penalizaciones TEXT COMMENT 'Cláusula de penalizaciones por incumplimiento';

-- Agregar columna clausula_sustitucion
ALTER TABLE cotizaciones 
ADD COLUMN IF NOT EXISTS clausula_sustitucion TEXT COMMENT 'Cláusula de sustitución de equipos';

-- Agregar columna fecha_vencimiento_inspeccion_oca (si no existe)
ALTER TABLE cotizaciones 
ADD COLUMN IF NOT EXISTS fecha_vencimiento_inspeccion_oca DATE COMMENT 'Fecha de vencimiento de inspección OCAA';

-- Verificar que las columnas se agregaron correctamente
SELECT 
    COLUMN_NAME, 
    DATA_TYPE, 
    IS_NULLABLE, 
    COLUMN_DEFAULT,
    COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'cotizaciones_gruas' 
  AND TABLE_NAME = 'cotizaciones'
  AND COLUMN_NAME IN (
      'moneda', 
      'revision_precios', 
      'clausula_responsabilidad', 
      'clausula_penalizaciones', 
      'clausula_sustitucion',
      'fecha_vencimiento_inspeccion_oca'
  )
ORDER BY COLUMN_NAME;

-- Mostrar mensaje de éxito
SELECT 'Columnas agregadas exitosamente' AS resultado;
