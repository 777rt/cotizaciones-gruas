-- Agregar campos de información logística y operativa a la tabla cotizaciones
-- Estos campos permiten especificar costos y condiciones de transporte, montaje y operación

ALTER TABLE cotizaciones
-- Transporte al sitio
ADD COLUMN transporte_costo DECIMAL(12,2) NULL COMMENT 'Costo del transporte al sitio',
ADD COLUMN transporte_plazo VARCHAR(100) NULL COMMENT 'Plazo estimado de transporte',
ADD COLUMN transporte_detalle TEXT NULL COMMENT 'Detalles del transporte (tarifas por tramo, recargos, etc)',
ADD COLUMN transporte_regreso_incluido BOOLEAN DEFAULT FALSE COMMENT 'Si incluye transporte de regreso',
ADD COLUMN transporte_recargo_finde DECIMAL(5,2) NULL COMMENT 'Recargo porcentual fin de semana',

-- Montaje y desmontaje
ADD COLUMN montaje_costo DECIMAL(12,2) NULL COMMENT 'Costo del montaje',
ADD COLUMN desmontaje_costo DECIMAL(12,2) NULL COMMENT 'Costo del desmontaje',
ADD COLUMN montaje_tiempo_estimado VARCHAR(100) NULL COMMENT 'Tiempo estimado de montaje (ej: 2 días)',
ADD COLUMN montaje_altura_base DECIMAL(10,2) NULL COMMENT 'Altura base incluida en el precio (metros)',
ADD COLUMN montaje_recargo_altura DECIMAL(12,2) NULL COMMENT 'Recargo por metro adicional',
ADD COLUMN montaje_recargo_finde DECIMAL(5,2) NULL COMMENT 'Recargo porcentual fin de semana',
ADD COLUMN viaticos_cuadrilla DECIMAL(12,2) NULL COMMENT 'Viáticos de la cuadrilla de montaje',
ADD COLUMN viaticos_dias INT NULL COMMENT 'Días de viáticos',

-- Operador
ADD COLUMN incluye_operador BOOLEAN DEFAULT FALSE COMMENT 'Si el arriendo incluye operador',
ADD COLUMN operador_tarifa_diaria DECIMAL(12,2) NULL COMMENT 'Tarifa diaria del operador',
ADD COLUMN operador_tarifa_mensual DECIMAL(12,2) NULL COMMENT 'Tarifa mensual del operador',
ADD COLUMN operador_hora_extra_lv DECIMAL(12,2) NULL COMMENT 'Tarifa hora extra lunes a viernes',
ADD COLUMN operador_hora_extra_finde DECIMAL(12,2) NULL COMMENT 'Tarifa hora extra fin de semana/festivos',
ADD COLUMN operador_observaciones TEXT NULL COMMENT 'Observaciones sobre el operador (documentos, certificados)',

-- Combustible y energía
ADD COLUMN combustible_incluido BOOLEAN DEFAULT FALSE COMMENT 'Si el combustible está incluido',
ADD COLUMN combustible_observaciones TEXT NULL COMMENT 'Observaciones sobre combustible (entrega seca, responsabilidad cliente, etc)',
ADD COLUMN energia_incluida BOOLEAN DEFAULT FALSE COMMENT 'Si la energía eléctrica está incluida';
