-- =====================================================
-- 📄 Tabla: movimiento_equipos
-- 📍 Módulo: Logística / Flota / Traslados
-- 📝 Descripción: Registra los traslados físicos de los equipos 
--    entre diferentes obras o desde/hacia la bodega central (Patio). 
--    Permite el seguimiento del equipo mientras está en tránsito.
-- =====================================================

CREATE TABLE IF NOT EXISTS `movimiento_equipos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Equipo
    `equipo_id` int(11) NOT NULL,
    
    -- Ruta del Movimiento
    `obra_origen_id` int(11) DEFAULT NULL COMMENT 'ID de la obra de salida (NULL si sale de bodega)',
    `obra_destino_id` int(11) DEFAULT NULL COMMENT 'ID de la obra de llegada (NULL si regresa a bodega)',
    
    -- Control de Tiempos
    `fecha_salida` datetime DEFAULT NULL COMMENT 'Fecha y hora real de partida',
    `fecha_llegada_estimada` datetime DEFAULT NULL COMMENT 'Fecha y hora prevista de llegada al destino',
    
    -- Estado del Tránsito
    `estado` enum('PENDIENTE','EN_CURSO','COMPLETADO') DEFAULT 'PENDIENTE',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para monitorear traslados de un equipo específico
    KEY `idx_mov_equipo` (`equipo_id`),
    -- Índice para ver movimientos activos (en curso)
    KEY `idx_mov_estado_fecha` (`estado`, `fecha_salida`),
    -- Índice para reportes de logística por destino
    KEY `idx_mov_destino` (`obra_destino_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
