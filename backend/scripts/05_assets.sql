-- =====================================================
-- 📄 Tabla: assets
-- 📍 Módulo: DAM (Digital Asset Management) / Archivos
-- 📝 Descripción: Centraliza la gestión de archivos multimedia, 
--    documentos, imágenes de equipos y comprobantes cargados al sistema.
-- =====================================================

CREATE TABLE IF NOT EXISTS `assets` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Información del archivo físico
    `filename` varchar(255) NOT NULL COMMENT 'Nombre del archivo con extensión',
    `type` varchar(255) NOT NULL COMMENT 'Tipo MIME (ej: image/jpeg, application/pdf)',
    `size` int(11) NOT NULL COMMENT 'Tamaño en bytes',
    
    -- Ubicación y Acceso
    `url` varchar(255) NOT NULL COMMENT 'URL pública o ruta de acceso al archivo',
    `folder` varchar(255) DEFAULT 'general' COMMENT 'Carpeta lógica de organización',
    
    -- Metadatos Multimedia
    `dimensions` varchar(255) DEFAULT NULL COMMENT 'Dimensiones si es imagen (ej: 1920x1080)',
    `tags` text DEFAULT NULL COMMENT 'Etiquetas para búsqueda (separadas por comas o JSON)',
    
    -- Auditoría
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para búsquedas por nombre de archivo o carpeta
    KEY `idx_assets_filename` (`filename`),
    KEY `idx_assets_folder` (`folder`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
