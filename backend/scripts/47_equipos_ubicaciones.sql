-- =====================================================
-- 📄 Tabla: equipos_ubicaciones
-- 📍 Módulo: Equipos / Logística / Geolocalización
-- 📝 Descripción: Registra la ubicación física actual e histórica 
--    de cada equipo de la flota. Permite diferenciar si el 
--    equipo está en bodega (PATIO) o desplegado en terreno (OBRA).
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipos_ubicaciones` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Equipo
    `equipo_id` int(11) NOT NULL,
    
    -- Tipo de Destino
    `tipo_ubicacion` enum('PATIO','OBRA') NOT NULL DEFAULT 'PATIO',
    
    -- Contexto de Obra (Si aplica)
    `obra_id` int(11) DEFAULT NULL COMMENT 'ID de la obra si tipo_ubicacion es OBRA',
    `nombre_obra` varchar(255) DEFAULT NULL COMMENT 'Snapshot o nombre manual para visualización rápida',
    
    -- Geolocalización y Dirección
    `lat` decimal(10,8) DEFAULT NULL,
    `lng` decimal(11,8) DEFAULT NULL,
    `direccion` text DEFAULT NULL COMMENT 'Dirección física o descripción del sitio',
    
    -- Control Temporal del Movimiento
    `fecha_inicio` datetime NOT NULL COMMENT 'Fecha de llegada a la ubicación',
    `fecha_fin` datetime DEFAULT NULL COMMENT 'Fecha de salida (NULL si es la ubicación actual)',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para obtener rápidamente la ubicación actual de todos los equipos
    KEY `idx_ub_actual` (`equipo_id`, `fecha_fin`),
    -- Índice para ver movimientos por obra
    KEY `idx_ub_obra` (`obra_id`),
    -- Índice para reportes de flota por tipo de ubicación
    KEY `idx_ub_tipo` (`tipo_ubicacion`),
    -- Índice geográfico básico
    KEY `idx_ub_geo` (`lat`, `lng`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
