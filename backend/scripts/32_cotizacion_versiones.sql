-- =====================================================
-- 📄 Tabla: cotizacion_versiones
-- 📍 Módulo: Ventas / Cotizaciones / Versionado
-- 📝 Descripción: Gestiona el historial de versiones (Revisiones) 
--    de una cotización. Almacena "snapshots" completos para 
--    permitir la comparación entre versiones y el retorno 
--    a estados anteriores si es necesario.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cotizacion_versiones` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Jerarquía de Versiones
    `cotizacion_id` int(11) NOT NULL COMMENT 'ID de la cotización raíz',
    `parent_version_id` int(11) DEFAULT NULL COMMENT 'ID de la versión de la cual se desprende esta (para ramificación)',
    
    -- Identificación de la Versión
    `numero_version` int(11) NOT NULL COMMENT 'Correlativo numérico (1, 2, 3...)',
    `version_label` varchar(20) DEFAULT NULL COMMENT 'Etiqueta legible (ej: v1.0, Rev-A)',
    
    -- Estado de la Versión
    `etapa` varchar(50) DEFAULT 'borrador' COMMENT 'Estado al momento de crear la versión',
    `motivo` text DEFAULT NULL COMMENT 'Justificación del porqué se creó esta nueva versión',
    
    -- Responsabilidad
    `creado_por_id` int(11) NOT NULL,
    
    -- Datos Persistidos (Snapshots)
    `snapshot` longtext NOT NULL COMMENT 'JSON completo con todos los datos e ítems de la cotización en ese instante',
    `delta_changes` longtext DEFAULT NULL COMMENT 'JSON que solo contiene las diferencias con la versión anterior',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Unicidad para evitar duplicar el número de versión en la misma cotización
    UNIQUE KEY `uq_cot_version_num` (`cotizacion_id`, `numero_version`),
    -- Índice para navegar por el árbol de versiones
    KEY `idx_ver_cot_parent` (`cotizacion_id`, `parent_version_id`),
    -- Índice por autoría
    KEY `idx_ver_creador` (`creado_por_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
