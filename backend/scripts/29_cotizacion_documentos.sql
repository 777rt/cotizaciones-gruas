-- =====================================================
-- 📄 Tabla: cotizacion_documentos
-- 📍 Módulo: Ventas / Cotizaciones / Gestión Documental Avanzada
-- 📝 Descripción: Gestiona los documentos oficiales de las cotizaciones,
--    tanto los subidos por usuarios como los generados automáticamente 
--    por el sistema (PDFs de ofertas). Incluye control de acceso y seguridad.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cotizacion_documentos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con la Cotización
    `cotizacion_id` int(11) NOT NULL,
    
    -- Información del Archivo
    `nombre_original` varchar(255) NOT NULL COMMENT 'Nombre original del archivo al ser subido',
    `nombre_almacenado` varchar(255) NOT NULL COMMENT 'Nombre físico único en el servidor',
    `extension` varchar(10) DEFAULT NULL COMMENT 'Extensión del archivo (ej: .pdf, .docx)',
    `mime_type` varchar(100) DEFAULT NULL COMMENT 'Tipo MIME oficial',
    `tamanio_bytes` bigint(20) DEFAULT NULL COMMENT 'Peso del archivo en bytes',
    
    -- Ubicación y Acceso
    `ruta_almacenamiento` varchar(500) DEFAULT NULL COMMENT 'Ruta interna absoluta o relativa al storage',
    `url_publica` varchar(500) DEFAULT NULL COMMENT 'URL externa si el archivo es público',
    
    -- Metadatos y Clasificación
    `tipo_documento` varchar(100) DEFAULT 'otros' COMMENT 'Categoría (ej: Oferta Técnica, Anexo Legal, Plan de Izaje)',
    `descripcion` text DEFAULT NULL,
    
    -- Control de Seguridad y Origen
    `es_publico` tinyint(4) DEFAULT 0 COMMENT '1: Visible mediante URL pública, 0: Privado',
    `requiere_autenticacion` tinyint(4) DEFAULT 1 COMMENT '1: Requiere token JWT para descarga',
    `es_generado` tinyint(4) DEFAULT 0 COMMENT '1: Creado automáticamente por el sistema, 0: Subido por humano',
    `documento_generated_id` int(11) DEFAULT NULL COMMENT 'ID de referencia si fue generado por una plantilla',
    
    -- Responsabilidad y Tiempos
    `subido_por_id` int(11) DEFAULT NULL COMMENT 'ID del usuario responsable',
    `fecha_subida` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `deleted_at` timestamp NULL DEFAULT NULL COMMENT 'Soft delete para documentos anulados',
    
    PRIMARY KEY (`id`),
    -- Índices para recuperación rápida
    KEY `idx_cot_doc_referencia` (`cotizacion_id`),
    KEY `idx_cot_doc_tipo` (`tipo_documento`),
    KEY `idx_cot_doc_subido` (`subido_por_id`),
    -- Índice para verificar archivos generados rápidamente
    KEY `idx_cot_doc_generado` (`es_generado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
