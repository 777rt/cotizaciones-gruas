-- =====================================================
-- 📄 Tabla: tariff_rules
-- 📍 Módulo: Ventas / Pricing / Reglas de Negocio
-- 📝 Descripción: Define las reglas dinámicas para el cálculo 
--    de tarifas. Permite aplicar factores multiplicadores 
--    basados en la duración del arriendo, temporada o 
--    volumen de equipos solicitados.
-- =====================================================

CREATE TABLE IF NOT EXISTS `tariff_rules` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificación de la Regla
    `name` varchar(255) NOT NULL COMMENT 'Nombre descriptivo (ej: Recargo por Temporada Alta, Descuento Larga Estancia)',
    
    -- Tipo de Disparador
    `type` enum('DURATION','SEASONAL','VOLUME') NOT NULL COMMENT 'Criterio para aplicar la regla',
    
    -- Rangos de Aplicación
    `min_value` int(11) DEFAULT 0 COMMENT 'Valor mínimo para activación (ej: 3 meses, 2 equipos)',
    `max_value` int(11) DEFAULT NULL COMMENT 'Valor máximo para activación (NULL si no tiene límite superior)',
    
    -- Impacto en el Precio
    `factor` decimal(5,2) NOT NULL DEFAULT 1.00 COMMENT 'Multiplicador (ej: 0.90 para 10% descuento, 1.15 para 15% recargo)',
    
    -- Estado
    `active` tinyint(4) DEFAULT 1 COMMENT '1: Habilitada para el motor de precios, 0: Deprecada',
    
    PRIMARY KEY (`id`),
    -- Índice para que el motor de precios busque reglas activas por tipo
    KEY `idx_tariff_rule_type_active` (`type`, `active`),
    -- Índice para filtros por nombre
    KEY `idx_tariff_rule_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
