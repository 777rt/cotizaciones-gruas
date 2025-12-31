-- =====================================================
-- 📄 Tabla: centros
-- 📍 Módulo: Logística / Estructura Organizativa
-- 📝 Descripción: Define los Centros Logísticos u Operativos 
--    de la empresa. Son las sedes principales que agrupan 
--    almacenes y gestionan flotas de equipos.
-- =====================================================

CREATE TABLE IF NOT EXISTS `centros` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificadores lógicos
    `codigo` varchar(4) NOT NULL COMMENT 'Código único del centro (ej: SANTI, ANTOF, CONCE)',
    `nombre` varchar(100) NOT NULL COMMENT 'Nombre completo de la sede',
    
    -- Ubicación
    `direccion` varchar(255) DEFAULT NULL COMMENT 'Dirección física del centro operativo',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El código de centro debe ser único globalmente
    UNIQUE KEY `uq_centro_codigo` (`codigo`),
    -- Índice para búsquedas por nombre
    KEY `idx_centro_nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
