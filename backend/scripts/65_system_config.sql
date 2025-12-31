-- =====================================================
-- 📄 Tabla: system_config
-- 📍 Módulo: Configuración Global / Parametrización
-- 📝 Descripción: Almacena parámetros de configuración llave-valor 
--    para el comportamiento del sistema. Soporta multi-dominio 
--    (scope) para permitir configuraciones diferenciadas.
-- =====================================================

CREATE TABLE IF NOT EXISTS `system_config` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Definición del Parámetro
    `key` varchar(255) NOT NULL COMMENT 'Identificador único del parámetro (ej: mail.sender.name)',
    `value` text DEFAULT NULL COMMENT 'Valor del parámetro',
    `category` varchar(255) DEFAULT 'general' COMMENT 'Agrupación para la UI de configuración',
    `description` varchar(255) DEFAULT NULL COMMENT 'Explicación del uso del parámetro',
    
    -- Ámbito de Aplicación (Scope)
    `scope` enum('default','website','store') DEFAULT 'default' COMMENT 'Nivel de aplicación del parámetro',
    `scope_id` int(11) DEFAULT 0 COMMENT 'ID del sitio o tienda específica si aplica',
    
    PRIMARY KEY (`id`),
    -- El conjunto de Key + Scope + ScopeID debe ser único
    UNIQUE KEY `uq_config_key_scope` (`key`, `scope`, `scope_id`),
    -- Índice para búsquedas rápidas por categoría
    KEY `idx_config_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
