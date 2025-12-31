-- =====================================================
-- 📄 Tabla: discount_policies
-- 📍 Módulo: Ventas / Pricing / Políticas Comerciales
-- 📝 Descripción: Define las reglas de descuento automático 
--    basadas en volumen (cantidad de equipos) o duración 
--    del contrato (meses). Permite incentivar arriendos largos.
-- =====================================================

CREATE TABLE IF NOT EXISTS `discount_policies` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificación de la Política
    `name` varchar(255) NOT NULL COMMENT 'Nombre de la política (ej: Descuento por Arriendo > 6 meses)',
    
    -- Disparadores (Triggers) de la Política
    `minQuantity` int(11) DEFAULT 1 COMMENT 'Cantidad mínima de ítems para aplicar el descuento',
    `minDurationMonths` int(11) DEFAULT 0 COMMENT 'Duración mínima en meses para aplicar el descuento',
    
    -- Lógica del Descuento
    `type` enum('PERCENTAGE','FIXED_PRICE') NOT NULL DEFAULT 'PERCENTAGE',
    `value` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Valor del descuento (% o monto fijo)',
    
    -- Control de Aplicación
    `overrideCatalog` tinyint(4) DEFAULT 0 COMMENT '1: Fuerza este precio sobre el catálogo, 0: Se suma a otras reglas',
    
    PRIMARY KEY (`id`),
    -- Índice para búsquedas por nombre
    KEY `idx_discount_policy_name` (`name`),
    -- Índice para buscar políticas aplicables según volumen y duración
    KEY `idx_discount_policy_triggers` (`minQuantity`, `minDurationMonths`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
