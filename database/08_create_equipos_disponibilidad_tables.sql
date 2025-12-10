-- Script para crear las tablas de disponibilidad y ubicación de equipos
-- Funcionalidad 3.2: Disponibilidad y Ubicación
-- Ejecutar en MySQL: mysql -u root cotizaciones_gruas < 08_create_equipos_disponibilidad_tables.sql

-- Tabla: equipos_ubicaciones
-- Almacena el historial de ubicaciones de cada equipo (PATIO/OBRA)
CREATE TABLE IF NOT EXISTS `equipos_ubicaciones` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `equipo_id` INT NOT NULL,
    `tipo_ubicacion` ENUM('PATIO', 'OBRA') NOT NULL DEFAULT 'PATIO',
    `obra_id` INT NULL,
    `lat` DECIMAL(10, 8) NOT NULL COMMENT 'Latitud geográfica',
    `lng` DECIMAL(11, 8) NOT NULL COMMENT 'Longitud geográfica',
    `fecha_inicio` DATETIME NOT NULL,
    `fecha_fin` DATETIME NULL COMMENT 'NULL indica ubicación activa',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT `fk_ubicaciones_equipo` FOREIGN KEY (`equipo_id`) 
        REFERENCES `equipos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Índices para rendimiento
    INDEX `idx_ubicaciones_equipo_id` (`equipo_id`),
    INDEX `idx_ubicaciones_fecha_fin` (`fecha_fin`),
    INDEX `idx_ubicaciones_equipo_fecha` (`equipo_id`, `fecha_fin`),
    INDEX `idx_ubicaciones_fecha_inicio` (`fecha_inicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Historial de ubicaciones de equipos (PATIO/OBRA)';

-- Tabla: equipos_eventos
-- Almacena eventos relacionados con equipos (traslados, inicio/fin obra, reservas)
CREATE TABLE IF NOT EXISTS `equipos_eventos` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `equipo_id` INT NOT NULL,
    `tipo_evento` ENUM('TRASLADO', 'INICIO_OBRA', 'FIN_OBRA', 'RESERVA') NOT NULL,
    `fecha` DATETIME NOT NULL,
    `datos` JSON NULL COMMENT 'Datos adicionales específicos del evento',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT `fk_eventos_equipo` FOREIGN KEY (`equipo_id`) 
        REFERENCES `equipos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Índices para rendimiento
    INDEX `idx_eventos_equipo_id` (`equipo_id`),
    INDEX `idx_eventos_fecha` (`fecha`),
    INDEX `idx_eventos_equipo_fecha` (`equipo_id`, `fecha`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Eventos relacionados con equipos para timeline';

-- Tabla: movimiento_equipos
-- Gestiona los movimientos de equipos entre ubicaciones
CREATE TABLE IF NOT EXISTS `movimiento_equipos` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `equipo_id` INT NOT NULL,
    `obra_origen_id` INT NULL COMMENT 'NULL si viene de PATIO',
    `obra_destino_id` INT NOT NULL,
    `fecha_salida` DATETIME NOT NULL,
    `fecha_llegada_estimada` DATETIME NOT NULL,
    `estado` ENUM('PENDIENTE', 'EN_CURSO', 'COMPLETADO') NOT NULL DEFAULT 'PENDIENTE',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT `fk_movimientos_equipo` FOREIGN KEY (`equipo_id`) 
        REFERENCES `equipos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Índices para rendimiento
    INDEX `idx_movimientos_equipo_id` (`equipo_id`),
    INDEX `idx_movimientos_estado` (`estado`),
    INDEX `idx_movimientos_equipo_estado` (`equipo_id`, `estado`),
    INDEX `idx_movimientos_fecha_salida` (`fecha_salida`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Movimientos de equipos entre ubicaciones';

-- Tabla: equipos_reservas
-- Gestiona las reservas de equipos para obras
CREATE TABLE IF NOT EXISTS `equipos_reservas` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `equipo_id` INT NOT NULL,
    `obra_id` INT NOT NULL,
    `fecha_inicio` DATETIME NOT NULL,
    `fecha_fin` DATETIME NOT NULL,
    `estado` ENUM('ACTIVA', 'PROGRAMADA', 'CANCELADA') NOT NULL DEFAULT 'PROGRAMADA',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT `fk_reservas_equipo` FOREIGN KEY (`equipo_id`) 
        REFERENCES `equipos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Índices para rendimiento
    INDEX `idx_reservas_equipo_id` (`equipo_id`),
    INDEX `idx_reservas_estado` (`estado`),
    INDEX `idx_reservas_equipo_estado` (`equipo_id`, `estado`),
    INDEX `idx_reservas_fechas` (`equipo_id`, `fecha_inicio`, `fecha_fin`),
    INDEX `idx_reservas_fecha_inicio` (`fecha_inicio`),
    INDEX `idx_reservas_fecha_fin` (`fecha_fin`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Reservas de equipos para obras';

-- Datos de ejemplo para testing (opcional)
-- Ubicación por defecto en patio (Santiago, Chile)
INSERT INTO `equipos_ubicaciones` (`equipo_id`, `tipo_ubicacion`, `lat`, `lng`, `fecha_inicio`)
SELECT `id`, 'PATIO', -33.4489, -70.6693, NOW()
FROM `equipos`
WHERE NOT EXISTS (
    SELECT 1 FROM `equipos_ubicaciones` WHERE `equipo_id` = `equipos`.`id`
);
