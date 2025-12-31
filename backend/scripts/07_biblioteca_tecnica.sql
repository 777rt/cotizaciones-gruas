-- =====================================================
-- 📄 Tabla: biblioteca_tecnica
-- 📍 Módulo: Biblioteca / Gestión Documental
-- 📝 Descripción: Almacena documentos técnicos, normativas y 
--    certificaciones necesarias para la operación y preventa.
-- =====================================================

CREATE TABLE IF NOT EXISTS `biblioteca_tecnica` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Información del Documento
    `titulo` varchar(255) NOT NULL,
    `descripcion` text DEFAULT NULL,
    
    -- Clasificación
    `categoria` enum('Normativa Chilena','Técnica de Equipo','Certificación Seguridad','Competencias Personal','Guías y Formularios') NOT NULL,
    
    -- Relación con productos/maquinaria
    `modelo_equipo` varchar(255) DEFAULT NULL COMMENT 'Modelo específico al que aplica (opcional)',
    
    -- Archivo y Acceso
    `url_archivo` varchar(255) NOT NULL,
    `tipo_archivo` enum('PDF','DWG','Excel','Imagen','Otro') DEFAULT 'PDF',
    
    -- Control de Validez y Visibilidad
    `fecha_vigencia` date DEFAULT NULL COMMENT 'Fecha de expiración del documento o norma',
    `es_publico` tinyint(4) DEFAULT 1 COMMENT '1: Visible para todos, 0: Solo personal interno',
    
    -- Organización
    `tags` text DEFAULT NULL COMMENT 'Palabras clave para búsqueda rápida',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índices para búsqueda
    KEY `idx_biblioteca_categoria` (`categoria`),
    KEY `idx_biblioteca_modelo` (`modelo_equipo`),
    FULLTEXT KEY `idx_biblioteca_search` (`titulo`, `tags`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
