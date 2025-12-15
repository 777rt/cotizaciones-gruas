-- Agregar campos de Seguridad y Responsabilidades a la tabla cotizaciones
-- Define certificaciones, EPP, responsabilidades compartidas y estándares de seguridad

ALTER TABLE cotizaciones

-- Certificaciones e Inspecciones
ADD COLUMN certificacion_maquina_vigente BOOLEAN DEFAULT TRUE COMMENT 'Si posee certificado de inspección anual vigente',
ADD COLUMN plan_montaje_incluido BOOLEAN DEFAULT FALSE COMMENT 'Si incluye plan de montaje/desmontaje conforme a normativa',
ADD COLUMN revision_estructural_terreno BOOLEAN DEFAULT FALSE COMMENT 'Si incluye revisión estructural del terreno de instalación',
ADD COLUMN certificaciones_adicionales TEXT NULL COMMENT 'Otras certificaciones específicas exigidas o incluidas',

-- Responsabilidades Proveedor (Propietario)
ADD COLUMN resp_mantencion_preventiva BOOLEAN DEFAULT TRUE COMMENT 'Proveedor asume mantención preventiva',
ADD COLUMN resp_repuestos_desgaste BOOLEAN DEFAULT TRUE COMMENT 'Proveedor asume repuestos por desgaste natural',
ADD COLUMN resp_operador_haberes BOOLEAN DEFAULT TRUE COMMENT 'Proveedor paga haberes de operador propio',

-- Responsabilidades Cliente (Arrendatario)
ADD COLUMN resp_combustible_abastecimiento BOOLEAN DEFAULT TRUE COMMENT 'Cliente abastece combustible',
ADD COLUMN resp_permisos_obra BOOLEAN DEFAULT TRUE COMMENT 'Cliente gestiona permisos de obra',
ADD COLUMN resp_entrega_epp BOOLEAN DEFAULT FALSE COMMENT 'Cliente entrega EPP al personal',
ADD COLUMN resp_examenes_induccion BOOLEAN DEFAULT TRUE COMMENT 'Cliente cubre costos de exámenes/inducción',

-- Seguridad y Condiciones
ADD COLUMN exigencias_prevencion_riesgos TEXT NULL COMMENT 'Exigencias específicas de prevención de riesgos (APR, ODI)',
ADD COLUMN condiciones_entrega_segura TEXT NULL COMMENT 'Condiciones de entrega segura (checklist inicial)';
