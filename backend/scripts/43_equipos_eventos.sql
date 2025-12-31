-- =====================================================
-- 📄 Tabla: equipos_eventos
-- 📍 Módulo: Equipos / Logística / Seguimiento de Flota
-- 📝 Descripción: Registra los hitos operativos de cada unidad 
--    (movimientos a obra, reservas, traslados). Permite 
--    reconstruir la línea de tiempo de uso de la maquinaria.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipos_eventos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Equipo
    `equipo_id` int(11) NOT NULL,
    
    -- Clasificación del Evento
    `tipo_evento` enum('TRASLADO','INICIO_OBRA','FIN_OBRA','RESERVA') NOT NULL,
    
    -- Marca de tiempo operativa
    `fecha` datetime NOT NULL COMMENT 'Fecha y hora real en que ocurre el evento',
    
    -- Datos complementarios
    `datos` longtext DEFAULT NULL COMMENT 'JSON con información extra del evento (ej: ubicación destino, responsable)',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para reconstruir el historial cronológico de un equipo
    KEY `idx_event_equipo_fecha` (`equipo_id`, `fecha` DESC),
    -- Índice para reportes de actividad por tipo
    KEY `idx_event_tipo` (`tipo_evento`),
    -- Índice para análisis cronológico global
    KEY `idx_event_fecha` (`fecha`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
