-- =====================================================
-- 📄 Tabla: proyecto_historial
-- 📍 Módulo: Clientes / Proyectos / Auditoría de Obra
-- 📝 Descripción: Registra la línea de tiempo de eventos críticos 
--    en la vida de un proyecto u obra. Permite rastrear 
--    cambios de estado y asociaciones de cotizaciones.
-- =====================================================

CREATE TABLE IF NOT EXISTS `proyecto_historial` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Proyecto (Cuenta)
    `proyecto_id` int(11) NOT NULL COMMENT 'ID de la cuenta o proyecto auditado',
    
    -- Clasificación del Hito
    `evento` enum('creacion','cambio_estado','cotizacion_asociada','cotizacion_aprobada','modificacion','comentario') NOT NULL,
    
    -- Trazabilidad de Estados
    `estado_anterior` varchar(50) DEFAULT NULL,
    `estado_nuevo` varchar(50) DEFAULT NULL,
    
    -- Relaciones de Negocio
    `cotizacion_id` int(11) DEFAULT NULL COMMENT 'ID de la cotización vinculada en este evento',
    
    -- Detalles y Responsabilidad
    `descripcion` text DEFAULT NULL COMMENT 'Explicación detallada del evento',
    `realizado_por` int(11) NOT NULL COMMENT 'ID del usuario que disparó el cambio',
    
    -- Marca de tiempo
    `fecha` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (`id`),
    -- Índice para reconstruir el historial cronológico de un proyecto específico
    KEY `idx_proy_hist_proyecto` (`proyecto_id`, `fecha` DESC),
    -- Índice para buscar todas las acciones de una cotización en proyectos
    KEY `idx_proy_hist_cotizacion` (`cotizacion_id`),
    -- Índice para filtros por tipo de evento
    KEY `idx_proy_hist_evento` (`evento`),
    -- Índice para auditoría por usuario
    KEY `idx_proy_hist_usuario` (`realizado_por`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
