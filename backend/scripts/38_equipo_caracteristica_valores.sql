-- =====================================================
-- 📄 Tabla: equipo_caracteristica_valores
-- 📍 Módulo: Equipos / Especificaciones Dinámicas (EAV)
-- 📝 Descripción: Almacena los valores reales de las 
--    características técnicas para cada unidad de equipo. 
--    Utiliza un modelo EAV (Entity-Attribute-Value) para permitir 
--    flexibilidad en los datos técnicos según el tipo de grúa.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipo_caracteristica_valores` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relaciones (Claves Foráneas)
    `equipo_id` int(11) NOT NULL COMMENT 'ID del equipo específico (maquinaria/unidad)',
    `caracteristica_id` int(11) NOT NULL COMMENT 'ID de la característica técnica definida en el maestro',
    
    -- Almacenamiento Multitipo (Depende de tipoDato en la tabla caracteristicas)
    `valor_numerico` decimal(15,3) DEFAULT NULL COMMENT 'Almacena valores como capacidad, altura, etc.',
    `valor_texto` varchar(255) DEFAULT NULL COMMENT 'Almacena valores de texto o descriptivos',
    `valor_fecha` date DEFAULT NULL COMMENT 'Almacena fechas como fabricación o última inspección',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Evitar que un mismo equipo tenga dos valores para la misma característica
    UNIQUE KEY `uq_equipo_caracteristica` (`equipo_id`, `caracteristica_id`),
    -- Índice para pivotar y obtener todas las características de un equipo rápido
    KEY `idx_val_equipo` (`equipo_id`),
    -- Índice para búsquedas por característica (ej: todas las grúas de 50 ton)
    KEY `idx_val_caracteristica` (`caracteristica_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
