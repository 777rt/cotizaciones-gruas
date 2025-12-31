-- =====================================================
-- 📄 Tabla: alert_configs
-- 📍 Módulo: Notificaciones / Preferencias de Usuario
-- 📝 Descripción: Almacena las preferencias de notificación 
--    personalizadas por usuario. Define qué canales están activos 
--    y bajo qué condiciones.
-- =====================================================

CREATE TABLE IF NOT EXISTS `alert_configs` (
    -- Identificador único
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el usuario
    `user_id` int(11) NOT NULL COMMENT 'ID del usuario al que pertenece la configuración',
    
    -- Canales de comunicación (Banderas/Flags)
    `email_enabled` tinyint(4) DEFAULT 1 COMMENT '1: Habilitado, 0: Deshabilitado',
    `sms_enabled` tinyint(4) DEFAULT 0 COMMENT '1: Habilitado, 0: Deshabilitado',
    `in_app_enabled` tinyint(4) DEFAULT 1 COMMENT 'Notificaciones internas dentro del Dashboard',
    
    -- Configuración de disparadores
    `trigger_source` varchar(255) DEFAULT 'all' COMMENT 'Origen de la alerta (ej: cotizaciones, mantenimiento, sistema)',
    
    -- Control de periodicidad
    `frequency` varchar(255) DEFAULT 'instant' COMMENT 'Frecuencia de envío: instant, daily_summary, weekly',
    
    PRIMARY KEY (`id`),
    -- Un usuario solo debe tener una configuración activa por tipo de fuente
    UNIQUE KEY `uq_user_source` (`user_id`, `trigger_source`),
    -- Índice para búsquedas por usuario
    KEY `idx_alert_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
