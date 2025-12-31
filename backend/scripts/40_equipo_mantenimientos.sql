-- =====================================================
-- 📄 Tabla: equipo_mantenimientos
-- 📍 Módulo: Equipos / Mantenimiento / Operaciones
-- 📝 Descripción: Registra el historial y la programación de 
--    mantenimientos preventivos y correctivos de la flota. 
--    Es esencial para garantizar la seguridad y disponibilidad.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipo_mantenimientos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Equipo
    `equipo_id` int(11) NOT NULL COMMENT 'ID del equipo que recibe el mantenimiento',
    
    -- Información de la Tarea
    `titulo` varchar(200) NOT NULL COMMENT 'Breve título del mantenimiento (ej: Cambio de Aceite)',
    `descripcion` text DEFAULT NULL COMMENT 'Detalle de las actividades a realizar',
    
    -- Control de Tiempos
    `fecha_programada` date NOT NULL COMMENT 'Fecha prevista para la intervención',
    `fecha_realizada` date DEFAULT NULL COMMENT 'Fecha real en que se completó el trabajo',
    
    -- Clasificación y Flujo
    `estado` enum('PENDIENTE','EN_CURSO','COMPLETADO','VENCIDO') DEFAULT 'PENDIENTE',
    `tipo` enum('PREVENTIVO','CORRECTIVO','PREDICTIVO','INSPECCION') NOT NULL DEFAULT 'PREVENTIVO',
    
    -- Resultados
    `observaciones` text DEFAULT NULL COMMENT 'Notas post-mantenimiento sobre hallazgos o piezas cambiadas',
    
    -- Auditoría (System)
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    PRIMARY KEY (`id`),
    -- Índice para historial de un equipo específico
    KEY `idx_mant_equipo_fecha` (`equipo_id`, `fecha_programada` DESC),
    -- Índice para el calendario de mantenimientos (Dashboard)
    KEY `idx_mant_calendario` (`fecha_programada`, `estado`),
    -- Índice para filtrar por tipo de mantenimiento
    KEY `idx_mant_tipo` (`tipo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
