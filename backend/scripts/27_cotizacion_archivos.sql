-- =====================================================
-- 📄 Tabla: cotizacion_archivos
-- 📍 Módulo: Ventas / Cotizaciones / Documentación
-- 📝 Descripción: Gestiona los archivos adjuntos específicos 
--    de cada cotización (ej: Especificaciones técnicas del cliente, 
--    planos de obra, o el PDF final generado).
-- =====================================================

CREATE TABLE IF NOT EXISTS `cotizacion_archivos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con la Cotización
    `cotizacion_id` int(11) NOT NULL COMMENT 'ID de la cotización a la que pertenece el archivo',
    
    -- Información del Archivo
    `nombre_original` varchar(255) NOT NULL COMMENT 'Nombre tal cual fue subido por el usuario',
    `nombre_archivo` varchar(255) NOT NULL COMMENT 'Nombre hash/aleatorio almacenado en el disco servidor',
    `mimetype` varchar(100) DEFAULT NULL COMMENT 'Tipo de archivo (image/png, application/pdf, etc.)',
    `tamano` int(11) DEFAULT NULL COMMENT 'Tamaño del archivo en bytes',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `created_by` int(11) DEFAULT NULL COMMENT 'ID del usuario que subió el documento',
    
    PRIMARY KEY (`id`),
    -- Índice para obtener rápidamente todos los adjuntos de una cotización
    KEY `idx_archivo_cotizacion` (`cotizacion_id`),
    -- Índice para búsquedas administrativas
    KEY `idx_archivo_usuario` (`created_by`)
    
    -- Se recomienda añadir FK una vez el sistema esté base
    -- CONSTRAINT `fk_archivo_cotizacion` FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
