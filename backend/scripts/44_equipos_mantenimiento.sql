-- =====================================================
-- 📄 Tabla: equipos_mantenimiento
-- 📍 Módulo: Equipos / Operaciones / Taller
-- 📝 Descripción: Versión extendida de la gestión de tareas de 
--    mantenimiento. Permite vincular fallas específicas del 
--    catálogo y adjuntar reportes o fotos de la intervención.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipos_mantenimiento` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Equipo
    `equipo_id` int(11) NOT NULL,
    
    -- Tipificación de la Falla (Relación con el catálogo)
    `catalogo_falla_id` int(11) DEFAULT NULL COMMENT 'ID del código de falla del catálogo maestro',
    
    -- Información de la Tarea
    `titulo` varchar(200) NOT NULL,
    `descripcion` text DEFAULT NULL,
    
    -- Clasificación y Flujo
    `tipo` enum('PREVENTIVO','CORRECTIVO','PREDICTIVO','INSPECCION') NOT NULL DEFAULT 'PREVENTIVO',
    `estado` enum('PENDIENTE','EN_CURSO','COMPLETADO','VENCIDO') DEFAULT 'PENDIENTE',
    
    -- Resultados y Evidencia
    `observaciones` text DEFAULT NULL,
    `adjunto` varchar(255) DEFAULT NULL COMMENT 'URL o ruta al reporte PDF o foto del mantenimiento',
    
    -- Control de Tiempos
    `fecha_programada` date NOT NULL,
    `fecha_realizada` date DEFAULT NULL,
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para historial por equipo
    KEY `idx_mant_v2_equipo` (`equipo_id`),
    -- Índice para vincular con el catálogo de fallas
    KEY `idx_mant_v2_falla` (`catalogo_falla_id`),
    -- Índice para paneles de control por estado y fecha
    KEY `idx_mant_v2_status_date` (`estado`, `fecha_programada`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
