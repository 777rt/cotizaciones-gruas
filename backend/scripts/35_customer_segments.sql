-- =====================================================
-- 📄 Tabla: customer_segments
-- 📍 Módulo: Ventas / Pricing / Segmentación
-- 📝 Descripción: Permite agrupar a los clientes en segmentos 
--    específicos (ej: VIP, Clientes Nuevos, Gran Minería) 
--    para aplicar estrategias de precios y listas de 
--    precios de forma masiva.
-- =====================================================

CREATE TABLE IF NOT EXISTS `customer_segments` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificación del Segmento
    `name` varchar(255) NOT NULL COMMENT 'Nombre del segmento (ej: Grandes Constructoras, Clientes Spot)',
    
    -- Vinculación comercial
    `priceListId` varchar(255) DEFAULT NULL COMMENT 'Referencia a la lista de precios asignada al segmento',
    
    -- Lógica de Prioridad y Estado
    `priority` int(11) DEFAULT 1 COMMENT 'Nivel de prioridad para aplicar reglas de negocio',
    `active` tinyint(4) DEFAULT 1 COMMENT '1: Activo, 0: Inactivo',
    
    PRIMARY KEY (`id`),
    -- Índice para búsquedas rápidas por nombre
    KEY `idx_segment_name` (`name`),
    -- Índice para filtrar solo segmentos activos por prioridad
    KEY `idx_segment_active_priority` (`active`, `priority` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
