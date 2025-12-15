/* 
  MIGRACIÓN: Estructura de Versionado Git-Like para Cotizaciones
  Fecha: 2025-12-15
  Descripción: Adapta la tabla de versiones para soportar arboles, deltas y etapas.
*/

-- 1. Agregar columnas para el control de versiones avanzado
ALTER TABLE `cotizacion_versiones`
ADD COLUMN `version_label` VARCHAR(20) NOT NULL DEFAULT 'v0.1' COMMENT 'Etiqueta legible: v0.1, v1.0, v1.1-B' AFTER `numero_version`,
ADD COLUMN `parent_version_id` INT NULL COMMENT 'Puntero a la versión padre para arboles de decisión' AFTER `cotizacion_id`,
ADD COLUMN `etapa` VARCHAR(50) NOT NULL DEFAULT 'BORRADOR' COMMENT 'Etapa del flujo: REQUERIMIENTO, TECNICA, COMERCIAL' AFTER `version_label`,
ADD COLUMN `delta_changes` LONGTEXT NULL COMMENT 'JSON con la diferencia respecto al padre' AFTER `snapshot`;

-- 2. Establecer la relación recursiva (Self-Referencing FK)
ALTER TABLE `cotizacion_versiones`
ADD CONSTRAINT `fk_cotizacion_version_parent`
FOREIGN KEY (`parent_version_id`) REFERENCES `cotizacion_versiones` (`id`) ON DELETE SET NULL;

-- 3. Inicializar etiquetas para registros existentes (Migración de datos)
-- Asumimos que lo que existe son versiones "firmes" (v1.0, v2.0)
UPDATE `cotizacion_versiones` 
SET `version_label` = CONCAT('v', `numero_version`, '.0'),
    `etapa` = 'COMERCIAL';
