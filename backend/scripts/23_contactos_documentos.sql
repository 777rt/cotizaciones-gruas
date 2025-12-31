-- =====================================================
-- 📄 Tabla: contactos_documentos
-- 📍 Módulo: Clientes / CRM / Documentación de Personal
-- 📝 Descripción: Almacena los documentos legales y habilitaciones 
--    de los contactos (ej: Carnet de identidad, Certificaciones 
--    de Rigger, Cursos de seguridad). Incluye control de vencimientos.
-- =====================================================

CREATE TABLE IF NOT EXISTS `contactos_documentos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Información del Archivo
    `nombre` varchar(255) NOT NULL COMMENT 'Nombre descriptivo del documento (ej: Certificación Rigger 2024)',
    `url` varchar(255) NOT NULL COMMENT 'Ruta de acceso o link de descarga al archivo',
    
    -- Control de Vigencia
    `fecha_vencimiento` date DEFAULT NULL COMMENT 'Fecha en que expira la validez del documento',
    `estado` varchar(255) DEFAULT 'Vigente' COMMENT 'Estado del documento (Vigente, Vencido, Por Vencer)',
    
    -- Relación con el Contacto
    `contactoId` int(11) NOT NULL COMMENT 'ID del contacto al que pertenece el documento',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para obtener rápidamente todos los documentos de un contacto
    KEY `idx_doc_contacto` (`contactoId`),
    -- Índice para monitorear vencimientos globales
    KEY `idx_doc_vencimiento` (`fecha_vencimiento`),
    -- Índice para filtrar por estado
    KEY `idx_doc_estado` (`estado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
