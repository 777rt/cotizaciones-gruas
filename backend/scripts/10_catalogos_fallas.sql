-- =====================================================
-- 📄 Tabla: catalogos_fallas
-- 📍 Módulo: Mantenimiento / Gestión de Averías
-- 📝 Descripción: Catálogo maestro de códigos para la tipificación 
--    de problemas técnicos. Estructura basada en estándares de 
--    mantenimiento industrial para diagnóstico y análisis.
-- =====================================================

CREATE TABLE IF NOT EXISTS `catalogos_fallas` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Categorización de la entrada
    `tipo` enum('SINTOMA','CAUSA','PARTE','ACTIVIDAD') NOT NULL COMMENT 'Clasificación del código dentro del flujo de avería',
    
    -- Jerarquía y Codificación
    `grupo_codigos` varchar(10) DEFAULT NULL COMMENT 'Agrupación lógica (ej: MOTOR, HIDR, ELEC)',
    `codigo` varchar(10) NOT NULL COMMENT 'Código abreviado de la falla o parte (ej: OVERHT, LEAK)',
    
    -- Detalle
    `descripcion` varchar(100) NOT NULL COMMENT 'Descripción legible del síntoma, causa o actividad',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Los códigos suelen ser únicos dentro de su grupo y tipo
    UNIQUE KEY `uq_catalogo_tipo_grupo_cod` (`tipo`, `grupo_codigos`, `codigo`),
    -- Índices para búsqueda rápida en formularios de mantenimiento
    KEY `idx_catalogo_tipo` (`tipo`),
    KEY `idx_catalogo_grupo` (`grupo_codigos`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
