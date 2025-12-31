-- =====================================================
-- 📄 Tabla: chatbot_missed_questions
-- 📍 Módulo: Inteligencia Artificial / Aprendizaje del Chatbot
-- 📝 Descripción: Registra las preguntas de los usuarios que el 
--    chatbot no pudo responder. Permite a los administradores 
--    identificar brechas de conocimiento y entrenar al bot.
-- =====================================================

CREATE TABLE IF NOT EXISTS `chatbot_missed_questions` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Contenido de la falla
    `question` text NOT NULL COMMENT 'Pregunta exacta que el robot no pudo contestar',
    `context` varchar(100) DEFAULT 'general' COMMENT 'Contexto o sección donde se hizo la pregunta',
    
    -- Estadísticas de impacto
    `frequency` int(11) DEFAULT 1 COMMENT 'Número de veces que diferentes usuarios han hecho esta misma pregunta',
    
    -- Flujo de trabajo administrativo
    `status` enum('pending','resolved','ignored') DEFAULT 'pending' COMMENT 'Estado de revisión por parte de los administradores',
    
    -- Marca de tiempo
    `last_asked_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última vez que se registró esta duda',
    
    PRIMARY KEY (`id`),
    -- Índice para priorizar las preguntas más frecuentes que están pendientes
    KEY `idx_missed_status_freq` (`status`, `frequency` DESC),
    -- Índice para buscar por contexto
    KEY `idx_missed_context` (`context`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
