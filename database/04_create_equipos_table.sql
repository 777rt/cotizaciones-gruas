-- Script para crear la tabla equipos
-- Ejecutar en MySQL: mysql -u root cotizaciones_gruas < 04_create_equipos_table.sql

CREATE TABLE IF NOT EXISTS `equipos` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `nombre` VARCHAR(150) NOT NULL,
    `tipo` ENUM('grua_torre', 'grua_movil', 'grua_puente', 'montacargas', 'otro') NOT NULL,
    `altura_max` DECIMAL(8, 2) NOT NULL,
    `capacidad_max` DECIMAL(8, 2) NOT NULL,
    `descripcion` VARCHAR(500) NULL,
    `foto` VARCHAR(255) NULL,
    `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
    `creado_por` INT NULL,
    `actualizado_por` INT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT `fk_equipos_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_equipos_actualizado_por` FOREIGN KEY (`actualizado_por`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    
    -- Índice único para evitar duplicados por nombre
    UNIQUE KEY `uk_equipos_nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices para búsquedas
CREATE INDEX `idx_equipos_tipo` ON `equipos`(`tipo`);
CREATE INDEX `idx_equipos_estado` ON `equipos`(`estado`);
