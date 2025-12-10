-- Script para solucionar problemas de base de datos
-- Ejecutar en MySQL Workbench, phpMyAdmin, o HeidiSQL

-- =====================================================
-- PASO 1: Arreglar el índice duplicado en usuarios
-- =====================================================

-- Primero ver qué registros tienen valores vacíos
SELECT id, nombre, apellido, rut, email, nombre_usuario FROM usuarios WHERE rut = '' OR email = '' OR nombre_usuario = '';

-- Eliminar registros con valores vacíos (usuarios inválidos)
-- NOTA: Comenta esta línea si quieres conservar esos registros y corregirlos manualmente
-- DELETE FROM usuarios WHERE rut = '' OR email = '' OR nombre_usuario = '';

-- Alternativa: Poner valores únicos temporales a registros vacíos
UPDATE usuarios SET rut = CONCAT('TEMP-', id) WHERE rut = '' OR rut IS NULL;
UPDATE usuarios SET email = CONCAT('temp-', id, '@temp.com') WHERE email = '' OR email IS NULL;
UPDATE usuarios SET nombre_usuario = CONCAT('user_', id) WHERE nombre_usuario = '' OR nombre_usuario IS NULL;

-- =====================================================
-- PASO 2: Crear tabla equipos (si no existe)
-- =====================================================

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
    CONSTRAINT `fk_equipos_actualizado_por` FOREIGN KEY (`actualizado_por`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índice único para evitar duplicados por nombre
ALTER TABLE `equipos` ADD UNIQUE INDEX `uk_equipos_nombre` (`nombre`);

-- Índices para búsquedas
CREATE INDEX IF NOT EXISTS `idx_equipos_tipo` ON `equipos`(`tipo`);
CREATE INDEX IF NOT EXISTS `idx_equipos_estado` ON `equipos`(`estado`);

-- =====================================================
-- PASO 3: Verificar estructura
-- =====================================================
DESCRIBE equipos;
SELECT COUNT(*) as total_usuarios FROM usuarios;
