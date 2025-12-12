USE cotizaciones_gruas;

-- Agregar columnas faltantes (combinacion de migration 10 y otras propiedades)
ALTER TABLE cotizaciones
ADD COLUMN validez_dias INT DEFAULT 30,
ADD COLUMN forma_pago TEXT NULL,
ADD COLUMN plazo_entrega VARCHAR(200) NULL,
ADD COLUMN garantia VARCHAR(200) NULL,
ADD COLUMN condiciones_adicionales TEXT NULL,
ADD COLUMN observaciones TEXT NULL,
ADD COLUMN precios_bloqueados BOOLEAN DEFAULT FALSE,
ADD COLUMN fecha_bloqueo_precios TIMESTAMP NULL,
-- Nuevas columnas extra
ADD COLUMN responsable_firma VARCHAR(200) NULL,
ADD COLUMN etiqueta_interna VARCHAR(100) NULL,
ADD COLUMN notas TEXT NULL;
