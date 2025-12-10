-- Migración para agregar campos de dirección y nombre de obra a equipos_ubicaciones
-- Fecha: 2024-12-10

ALTER TABLE equipos_ubicaciones 
ADD COLUMN direccion TEXT NULL AFTER lng,
ADD COLUMN nombre_obra VARCHAR(255) NULL AFTER direccion;

-- Comentarios para documentación
ALTER TABLE equipos_ubicaciones 
MODIFY COLUMN direccion TEXT NULL COMMENT 'Dirección completa de la ubicación',
MODIFY COLUMN nombre_obra VARCHAR(255) NULL COMMENT 'Nombre de la obra (si aplica)';
