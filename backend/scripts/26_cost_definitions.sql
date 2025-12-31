-- =====================================================
-- 📄 Tabla: cost_definitions
-- 📍 Módulo: Pricing / Análisis de Costos
-- 📝 Descripción: Define la estructura de costos base para la 
--    prestación de servicios. Permite clasificar costos fijos 
--    y variables según diferentes metodologías contables.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cost_definitions` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificación del Costo
    `name` varchar(255) NOT NULL COMMENT 'Nombre del costo (ej: Seguros, Mantención Preventiva, Operador)',
    `description` varchar(255) DEFAULT NULL COMMENT 'Breve explicación del alcance del costo',
    
    -- Clasificación Financiera
    `type` enum('FIXED','VARIABLE') NOT NULL DEFAULT 'FIXED' COMMENT 'Clasificación contable del costo',
    `methodology` enum('DIRECT','STANDARD','ABC') DEFAULT 'DIRECT' COMMENT 'Metodología de costeo aplicada (Directo, Estándar o Basado en Actividades)',
    
    -- Valores y Unidades
    `value` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Monto o tasa del costo',
    `unit` varchar(255) DEFAULT NULL COMMENT 'Unidad de medida (ej: mensual, por hora, por km)',
    
    -- Auditoría (System)
    `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para búsquedas por nombre
    KEY `idx_cost_def_name` (`name`),
    -- Índice para análisis por tipo y metodología
    KEY `idx_cost_def_type_method` (`type`, `methodology`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
