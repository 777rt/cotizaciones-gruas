-- =====================================================
-- 📄 Tabla: kpi_targets
-- 📍 Módulo: Dashboard / BI / Gestión del Desempeño
-- 📝 Descripción: Define los objetivos (Metas) para los 
--    Indicadores Clave de Desempeño (KPIs). Permite al 
--    sistema comparar el rendimiento real frente a las metas 
--    y disparar alertas visuales si se cruzan los umbrales.
-- =====================================================

CREATE TABLE IF NOT EXISTS `kpi_targets` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Definición del Indicador
    `name` varchar(255) NOT NULL COMMENT 'Nombre del KPI (ej: Tasa de Uso de Flota, Margen Promedio)',
    `category` varchar(255) DEFAULT 'general' COMMENT 'Categoría (ej: Ventas, Operaciones, Finanzas)',
    
    -- Metas y Umbrales
    `targetValue` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Valor objetivo o meta a alcanzar',
    `unit` varchar(255) DEFAULT NULL COMMENT 'Unidad de medida (ej: %, Ton, USD, Días)',
    `warningThreshold` int(11) DEFAULT 80 COMMENT 'Porcentaje de cumplimiento (ej: <80%) que dispara la alerta de advertencia',
    
    -- Auditoría (System)
    `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El nombre del KPI suele ser único dentro de su categoría
    UNIQUE KEY `uq_kpi_name_cat` (`name`, `category`),
    -- Índice para organizar los KPIs en el Dashboard por categoría
    KEY `idx_kpi_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
