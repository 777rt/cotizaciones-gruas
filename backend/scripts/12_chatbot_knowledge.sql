-- =====================================================
-- 📄 Tabla: chatbot_knowledge
-- 📍 Módulo: Inteligencia Artificial / Chatbot de Soporte
-- 📝 Descripción: Base de conocimientos del asistente virtual. 
--    Almacena respuestas dinámicas basadas en palabras clave 
--    y contextos operativos para guiar al usuario.
-- =====================================================

CREATE TABLE IF NOT EXISTS `chatbot_knowledge` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Lógica de Matching
    `keywords` text NOT NULL COMMENT 'Lista de palabras clave separadas por comas para búsqueda',
    `answer` text NOT NULL COMMENT 'Respuesta que entregará el bot al usuario',
    `context` varchar(100) DEFAULT 'general' COMMENT 'Contexto de la conversación (ej: ventas, tecnico, legal)',
    
    -- Acciones Sugeridas (Quick Replies)
    `action_label` varchar(50) DEFAULT NULL COMMENT 'Texto del botón de acción (ej: Ver Catálogo)',
    `action_route` varchar(200) DEFAULT NULL COMMENT 'Ruta de la aplicación a la que redirige el botón',
    
    -- Estadísticas y Control
    `usage_count` int(11) DEFAULT 0 COMMENT 'Contador de veces que se ha entregado esta respuesta',
    `is_active` tinyint(1) DEFAULT 1 COMMENT '1: Activo, 0: Inactivo/Borrador',
    
    -- Auditoría Temporal
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    PRIMARY KEY (`id`),
    -- Índice FULLTEXT para búsquedas semánticas potentes en las palabras clave
    FULLTEXT KEY `idx_chatbot_keywords` (`keywords`),
    -- Índice para filtrar por contexto y estado de activación
    KEY `idx_chatbot_context_active` (`context`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
