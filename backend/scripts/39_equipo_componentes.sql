-- =====================================================
-- 📄 Tabla: equipo_componentes
-- 📍 Módulo: Equipos / Inventario / Logística
-- 📝 Descripción: Registra los componentes o accesorios que 
--    forman parte de un equipo o que pueden ser arrendados 
--    de forma independiente (ej: Tramos de torre, contrapesos, 
--    jaulas, etc.). Incluye control de stock y costos base.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipo_componentes` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Información del Componente
    `nombre` varchar(255) NOT NULL COMMENT 'Nombre del componente (ej: Tramo de Torre 600mm)',
    `tipo` varchar(255) DEFAULT NULL COMMENT 'Categorización (ej: Estructural, Eléctrico, Contrapeso)',
    
    -- Lógica Financiera
    `costo_arriendo` decimal(10,2) DEFAULT 0.00 COMMENT 'Tarifa base de arriendo por este componente',
    `costo_logistica` decimal(10,2) DEFAULT 0.00 COMMENT 'Costo asociado al movimiento/transporte del componente',
    
    -- Control de Inventario
    `stock_total` int(11) NOT NULL DEFAULT 0,
    `stock_disponible` int(11) NOT NULL DEFAULT 0,
    
    -- Relación Padre (Opcional)
    `equipo_id` int(11) DEFAULT NULL COMMENT 'ID del equipo principal al que suele pertenecer',
    
    PRIMARY KEY (`id`),
    -- Índice para buscar componentes vinculados a un equipo
    KEY `idx_comp_equipo` (`equipo_id`),
    -- Índice para búsquedas por nombre
    KEY `idx_comp_nombre` (`nombre`),
    -- Índice para gestión de stock por tipo
    KEY `idx_comp_stock` (`tipo`, `stock_disponible`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
