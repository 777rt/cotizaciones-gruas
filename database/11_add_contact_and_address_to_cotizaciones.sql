USE cotizaciones_gruas;

-- Agregar columnas para dirección de obra y contacto específico en la cotización
ALTER TABLE cotizaciones
ADD COLUMN direccion_obra TEXT NULL,
ADD COLUMN contacto_nombre VARCHAR(200) NULL,
ADD COLUMN contacto_fono VARCHAR(50) NULL,
ADD COLUMN contacto_email VARCHAR(100) NULL,
ADD COLUMN tiempo_estimado_arriendo VARCHAR(100) NULL;
