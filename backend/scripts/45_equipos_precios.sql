-- =====================================================
-- 📄 Tabla: equipos_precios
-- 📍 Módulo: Equipos / Pricing / Finanzas
-- 📝 Descripción: Define el tarifario base para cada equipo. 
--    Permite gestionar precios de venta y arriendo (día, semana, mes),
--    manteniendo un registro de costos operativos para el cálculo de márgenes.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipos_precios` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Equipo
    `equipo_id` int(11) NOT NULL,
    
    -- Configuración de Tarifa
    `tipo_tarifa` enum('venta','renta_dia','renta_semana','renta_mes') NOT NULL DEFAULT 'renta_mes',
    
    -- Valores Financieros (Precios)
    `precio_base` decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Precio de lista sugerido',
    `precio_minimo` decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Precio piso (mínimo permitido sin aprobación extra)',
    
    -- Estructura de Costos (Para análisis de rentabilidad)
    `costo_operacional` decimal(12,2) DEFAULT 0.00 COMMENT 'Costo directo de operación',
    `costo_mantenimiento` decimal(12,2) DEFAULT 0.00 COMMENT 'Provisión para mantenimiento',
    
    -- Vigencia y Estado
    `fecha_inicio` date DEFAULT NULL,
    `fecha_fin` date DEFAULT NULL,
    `activo` tinyint(1) DEFAULT 1 COMMENT '1: Tarifa vigente, 0: Tarifa obsoleta',
    
    -- Auditoría (System)
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `creado_por` int(11) DEFAULT NULL,
    
    PRIMARY KEY (`id`),
    -- Índice para buscar todas las tarifas de un equipo
    KEY `idx_precios_equipo` (`equipo_id`),
    -- Índice para buscar tarifas vigentes por fecha
    KEY `idx_precios_vigencia` (`fecha_inicio`, `fecha_fin`, `activo`),
    -- Índice por tipo de tarifa
    KEY `idx_precios_tipo` (`tipo_tarifa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
