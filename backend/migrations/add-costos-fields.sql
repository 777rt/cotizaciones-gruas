-- Agregar campos de desglose de costos (tarifas y cargos adicionales) a la tabla cotizaciones
-- Estos campos permiten especificar tarifas base, horas extras, seguros y recargos

ALTER TABLE cotizaciones
-- Tarifas base
ADD COLUMN tarifa_diaria DECIMAL(12,2) NULL COMMENT 'Tarifa base diaria del arriendo',
ADD COLUMN tarifa_semanal DECIMAL(12,2) NULL COMMENT 'Tarifa base semanal del arriendo',
ADD COLUMN tarifa_mensual DECIMAL(12,2) NULL COMMENT 'Tarifa base mensual del arriendo',
ADD COLUMN descuento_semanal DECIMAL(5,2) NULL COMMENT 'Descuento porcentual por arriendo semanal (10-15%)',
ADD COLUMN descuento_mensual DECIMAL(5,2) NULL COMMENT 'Descuento porcentual por arriendo mensual (20-30%)',

-- Horas extras y recargos
ADD COLUMN hora_extra_lv DECIMAL(12,2) NULL COMMENT 'Tarifa por hora extra lunes a viernes',
ADD COLUMN hora_extra_sabado DECIMAL(12,2) NULL COMMENT 'Tarifa por hora extra sábado',
ADD COLUMN hora_extra_domingo_festivo DECIMAL(12,2) NULL COMMENT 'Tarifa por hora extra domingo/festivo',
ADD COLUMN tarifa_sabado_manana DECIMAL(12,2) NULL COMMENT 'Tarifa sábado mañana (8-14h)',
ADD COLUMN recargo_nocturno DECIMAL(5,2) NULL COMMENT 'Recargo porcentual por trabajo nocturno',
ADD COLUMN recargo_festivo DECIMAL(5,2) NULL COMMENT 'Recargo porcentual por día festivo',

-- Seguros obligatorios
ADD COLUMN seguro_equipo_incluido BOOLEAN DEFAULT TRUE COMMENT 'Si incluye seguro del equipo',
ADD COLUMN seguro_operador_incluido BOOLEAN DEFAULT TRUE COMMENT 'Si incluye seguro del operador',
ADD COLUMN seguro_responsabilidad_civil DECIMAL(12,2) NULL COMMENT 'Costo del seguro de responsabilidad civil',
ADD COLUMN seguro_observaciones TEXT NULL COMMENT 'Observaciones sobre seguros y pólizas',

-- Combustible y energía adicional
ADD COLUMN combustible_costo_estimado DECIMAL(12,2) NULL COMMENT 'Costo estimado de combustible',
ADD COLUMN combustible_consumo_diario DECIMAL(10,2) NULL COMMENT 'Consumo diario estimado (litros)',
ADD COLUMN generador_electrico_costo DECIMAL(12,2) NULL COMMENT 'Costo de alquiler de generador eléctrico',

-- Imprevistos y variaciones
ADD COLUMN permite_reajuste_tarifa BOOLEAN DEFAULT FALSE COMMENT 'Si permite reajuste de tarifa por inflación',
ADD COLUMN recargo_altura_extra DECIMAL(5,2) NULL COMMENT 'Recargo porcentual por altura adicional',
ADD COLUMN metros_altura_extra DECIMAL(10,2) NULL COMMENT 'Cada cuántos metros se aplica recargo (ej: 2.5m)',
ADD COLUMN clausula_reajuste TEXT NULL COMMENT 'Cláusula de reajuste de tarifa',

-- Otros cargos
ADD COLUMN otros_cargos TEXT NULL COMMENT 'Otros cargos adicionales no contemplados';
