-- =====================================================
-- 📄 Tabla: cms_pages
-- 📍 Módulo: CMS / Gestión de Contenido
-- 📝 Descripción: Almacena las páginas estáticas o dinámicas 
--    del sistema (ej: Términos y Condiciones, Ayuda, etc.).
--    Permite gestionar contenido desde la base de datos sin 
--    necesidad de nuevos despliegues de código.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cms_pages` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Información de la Página
    `title` varchar(255) NOT NULL COMMENT 'Título de la página',
    `slug` varchar(255) NOT NULL COMMENT 'URL amigable (ej: terminos-y-condiciones)',
    
    -- Contenido y Estructura
    `content` text DEFAULT NULL COMMENT 'Cuerpo de la página (soporta HTML o Markdown)',
    `layout` varchar(255) DEFAULT 'default' COMMENT 'Nombre de la plantilla frontend a utilizar',
    `language` varchar(255) DEFAULT 'es' COMMENT 'Código de idioma (es, en, etc.)',
    
    -- Control de Ciclo de Vida
    `status` varchar(255) DEFAULT 'draft' COMMENT 'Estado: draft, published, archived',
    
    -- Auditoría
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El slug debe ser único para el enrutamiento correcto en el frontend
    UNIQUE KEY `uq_cms_slug` (`slug`),
    -- Índices para búsqueda por estado e idioma
    KEY `idx_cms_status` (`status`),
    KEY `idx_cms_lang` (`language`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
