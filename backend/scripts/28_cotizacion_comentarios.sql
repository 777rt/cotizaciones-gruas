-- =====================================================
-- 📄 Tabla: cotizacion_comentarios
-- 📍 Módulo: Ventas / Cotizaciones / Colaboración
-- 📝 Descripción: Sistema de hilos de conversación y notas 
--    asociadas a una cotización. Permite la comunicación 
--    entre ejecutivos, aprobadores y revisiones del cliente.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cotizacion_comentarios` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con la Cotización
    `cotizacion_id` int(11) NOT NULL COMMENT 'ID de la cotización vinculada',
    
    -- Contenido y Clasificación
    `comentario` text NOT NULL,
    `tipo` enum('general','revision','aprobacion','rechazo','interno','cliente') DEFAULT 'general',
    
    -- Banderas de Visibilidad y Prioridad
    `es_interno` tinyint(4) DEFAULT 1 COMMENT '1: Solo visible para staff, 0: Visible para el cliente',
    `es_importante` tinyint(4) DEFAULT 0 COMMENT '1: Marcado como nota destacada',
    
    -- Relación con el Usuario
    `usuario_id` int(11) NOT NULL COMMENT 'ID del usuario que escribió el comentario',
    
    -- Threading (Hilos de respuesta)
    `comentario_padre_id` int(11) DEFAULT NULL COMMENT 'Referencia para anidar respuestas si existe un hilo',
    
    -- Auditoría y Borrado Lógico
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `deleted_at` timestamp NULL DEFAULT NULL COMMENT 'Timestamp para soft delete',
    
    PRIMARY KEY (`id`),
    -- Índice para cargar el hilo de una cotización ordenado cronológicamente
    KEY `idx_com_cotizacion_fecha` (`cotizacion_id`, `created_at`),
    -- Índice para búsquedas por usuario
    KEY `idx_com_usuario` (`usuario_id`),
    -- Índice para manejar las respuestas de forma jerárquica
    KEY `idx_com_padre` (`comentario_padre_id`),
    -- Índice para filtrar por visibilidad e importancia (Dashboard)
    KEY `idx_com_flags` (`es_interno`, `es_importante`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
