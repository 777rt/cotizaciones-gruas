-- =====================================================
-- 📄 Tabla: clase_caracteristicas
-- 📍 Módulo: Equipos / Configuraciones Ténicas
-- 📝 Descripción: Tabla asociativa (Many-to-Many) que vincula 
--    un tipo o clase de equipo con sus características técnicas 
--    correspondientes. Define qué atributos "existen" para cada tipo.
-- =====================================================

CREATE TABLE IF NOT EXISTS `clase_caracteristicas` (
    -- Claves foráneas que forman una clave primaria compuesta
    `clase_id` int(11) NOT NULL COMMENT 'ID de la Clase/Categoría de Equipo (ej: Grúa PUMA)',
    `caracteristica_id` int(11) NOT NULL COMMENT 'ID de la Característica técnica (ej: Altura)',
    
    PRIMARY KEY (`clase_id`, `caracteristica_id`),
    
    -- Índices para mejorar la velocidad de JOINS
    KEY `idx_clase_carac_cid` (`caracteristica_id`),
    KEY `idx_clase_carac_id` (`clase_id`)
    
    -- NOTA: Se recomienda añadir FOREIGN KEYS una vez que las tablas maestras 
    -- correspondientes estén creadas en el entorno.
    -- CONSTRAINT `fk_clase_carac_item` FOREIGN KEY (`caracteristica_id`) REFERENCES `caracteristicas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
