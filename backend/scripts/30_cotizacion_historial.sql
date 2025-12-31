-- =====================================================
-- 📄 Tabla: cotizacion_historial
-- 📍 Módulo: Ventas / Cotizaciones / Auditoría
-- 📝 Descripción: Registra el rastro de auditoría de cada 
--    cotización. Almacena cambios de estado, modificaciones 
--    de valores y quién realizó cada acción.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cotizacion_historial` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con la Cotización
    `cotizacion_id` int(11) NOT NULL COMMENT 'ID de la cotización auditada',
    
    -- Trazabilidad de Estados
    `estado_anterior` varchar(50) DEFAULT NULL COMMENT 'Estado de la cotización antes del cambio',
    `estado_nuevo` varchar(50) DEFAULT NULL COMMENT 'Estado de la cotización post-cambio',
    
    -- Detalles de la acción
    `accion` varchar(100) DEFAULT NULL COMMENT 'Tipo de acción realizada (ej: CREACION, ACTUALIZACION, ENVIO)',
    `descripcion` text DEFAULT NULL COMMENT 'Resumen legible de lo ocurrido',
    `cambios` text DEFAULT NULL COMMENT 'Detalle técnico o JSON con los campos modificados',
    
    -- Responsabilidad
    `usuario_id` int(11) NOT NULL COMMENT 'ID del usuario que ejecutó la acción',
    
    -- Marca de tiempo
    `fecha` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para reconstruir la cronología de una cotización específica
    KEY `idx_historial_cotizacion` (`cotizacion_id`, `fecha` DESC),
    -- Índice para auditoría por usuario
    KEY `idx_historial_usuario` (`usuario_id`),
    -- Índice para búsquedas por tipo de acción
    KEY `idx_historial_accion` (`accion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
