-- =====================================================
-- 📄 Tabla: almacenes
-- 📍 Módulo: Inventario / Logística
-- 📝 Descripción: Define las ubicaciones físicas de almacenamiento 
--    dentro de un centro operativo. Permite segregar stock 
--    (ej: repuestos, herramientas, stock reservado).
-- =====================================================

CREATE TABLE IF NOT EXISTS `almacenes` (
    -- Identificador único
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificadores lógicos
    `codigo` varchar(4) NOT NULL COMMENT 'Código corto del almacén (ej: A001, REP1)',
    `nombre` varchar(100) NOT NULL COMMENT 'Nombre descriptivo (ej: Almacén de Neumáticos)',
    
    -- Estructura Organizativa
    `centro_id` int(11) NOT NULL COMMENT 'Relación con el Centro Logístico superior',
    
    -- Propiedades
    `es_reservado` tinyint(4) DEFAULT 0 COMMENT '1: Solo para stock en reserva, 0: Stock disponible general',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El código de almacén suele ser único por centro
    UNIQUE KEY `uq_almacen_centro_codigo` (`centro_id`, `codigo`),
    -- Índice para navegar por centros
    KEY `idx_almacen_centro` (`centro_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
