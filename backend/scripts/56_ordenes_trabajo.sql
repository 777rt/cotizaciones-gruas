-- =====================================================
-- 📄 Tabla: ordenes_trabajo
-- 📍 Módulo: Logística / Operaciones / Terreno
-- 📝 Descripción: Gestiona las órdenes de trabajo derivadas de una 
--    cotización aprobada. Define las tareas operativas a realizar 
--    en terreno (traslados, montajes, servicios técnicos).
-- =====================================================

CREATE TABLE IF NOT EXISTS `ordenes_trabajo` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificación de la Orden
    `codigo` varchar(255) NOT NULL COMMENT 'Código único de la orden (ej: OT-2025-0001)',
    `tipo` varchar(20) DEFAULT NULL COMMENT 'Tipo de trabajo (ej: MONT, TRAS, SERV, DESM)',
    
    -- Relación de Origen
    `cotizacion_id` int(11) DEFAULT NULL COMMENT 'ID de la cotización que originó esta orden',
    
    -- Programación y Logística
    `fecha_programada` date NOT NULL COMMENT 'Fecha prevista para la ejecución en terreno',
    `direccion_origen` text DEFAULT NULL COMMENT 'Punto de partida (ej: Patio Bodega)',
    `direccion_destino` text DEFAULT NULL COMMENT 'Punto de ejecución (ej: Obra Cliente)',
    
    -- Instrucciones Técnicas
    `instrucciones` text DEFAULT NULL COMMENT 'Detalle pormenorizado de las tareas a realizar',
    
    -- Control de Estado
    `estado` varchar(20) DEFAULT 'creada' COMMENT 'creada, programada, en_proceso, completada, cancelada',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `creado_por_id` int(11) DEFAULT NULL COMMENT 'ID del usuario que generó la orden',
    
    PRIMARY KEY (`id`),
    -- El código de orden debe ser único
    UNIQUE KEY `uq_ot_codigo` (`codigo`),
    -- Índice para listar órdenes por cotización
    KEY `idx_ot_cotizacion` (`cotizacion_id`),
    -- Índice para el calendario operativo
    KEY `idx_ot_calendario` (`fecha_programada`, `estado`),
    -- Índice para seguimiento por usuario creador
    KEY `idx_ot_creador` (`creado_por_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
