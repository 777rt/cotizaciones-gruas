-- =====================================================
-- 📄 Tabla: documentos_generados
-- 📍 Módulo: Ventas / Generación de Documentos / Reportes
-- 📝 Descripción: Registra cada archivo PDF, Excel o Word que 
--    el sistema genera automáticamente. Incluye trazabilidad 
--    de lectura por parte del cliente y gestión de enlaces públicos.
-- =====================================================

CREATE TABLE IF NOT EXISTS `documentos_generados` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relaciones de Origen
    `cotizacion_id` int(11) DEFAULT NULL COMMENT 'ID de la cotización vinculada (si aplica)',
    `plantilla_id` int(11) DEFAULT NULL COMMENT 'Referencia a la plantilla utilizada para la generación',
    
    -- Clasificación del Documento
    `tipo_documento` enum('cotizacion','factura','orden_compra','contrato') NOT NULL DEFAULT 'cotizacion',
    `formato` enum('pdf','excel','word') NOT NULL DEFAULT 'pdf',
    
    -- Datos del Archivo Físico
    `nombre_archivo` varchar(255) NOT NULL COMMENT 'Nombre final asignado al archivo',
    `ruta_archivo` varchar(500) NOT NULL COMMENT 'Ruta completa en el almacenamiento servidor',
    `tamanio_bytes` bigint(20) DEFAULT NULL,
    `hash_archivo` varchar(64) DEFAULT NULL COMMENT 'Hash (SHA256) para verificar integridad del archivo',
    
    -- Acceso Externo (Public View)
    `token_publico` varchar(100) DEFAULT NULL COMMENT 'Token único para acceso sin login si se habilita',
    `url_publica` varchar(500) DEFAULT NULL COMMENT 'URL generada para compartir con el cliente',
    `fecha_expiracion_enlace` timestamp NULL DEFAULT NULL COMMENT 'Fecha límite para que el enlace deje de funcionar',
    
    -- Métricas de Interacción
    `veces_descargado` int(11) DEFAULT 0,
    `fecha_ultima_descarga` timestamp NULL DEFAULT NULL,
    `visto_por_cliente` tinyint(1) DEFAULT 0 COMMENT '1: El cliente abrió el enlace, 0: Aún no leído',
    `fecha_visto` timestamp NULL DEFAULT NULL COMMENT 'Momento exacto de la primera lectura del cliente',
    
    -- Registro de Creación
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `generado_por` int(11) DEFAULT NULL COMMENT 'ID del usuario que disparó la generación',
    
    PRIMARY KEY (`id`),
    -- Índice para listar documentos de una cotización
    KEY `idx_doc_gen_cotizacion` (`cotizacion_id`),
    -- Índice para validar tokens públicos de forma rápida
    UNIQUE KEY `uq_doc_gen_token` (`token_publico`),
    -- Índice para reportes de lectura y efectividad
    KEY `idx_doc_gen_visto` (`visto_por_cliente`),
    -- Índice por fecha para purga de archivos antiguos
    KEY `idx_doc_gen_fecha` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
