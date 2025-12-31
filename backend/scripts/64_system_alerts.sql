-- =====================================================
-- 📄 Tabla: system_alerts
-- 📍 Módulo: Sistema / Monitorización / Notificaciones Admin
-- 📝 Descripción: Registra alertas generadas por el propio sistema 
--    relacionadas con la salud de la infraestructura, seguridad 
--    o licencias. Permite a los administradores reaccionar 
--    ante eventos críticos.
-- =====================================================

CREATE TABLE IF NOT EXISTS `system_alerts` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Clasificación de la Alerta
    `type` enum('critical','warning','info') NOT NULL DEFAULT 'info' COMMENT 'Severidad de la alerta',
    `trigger_source` enum('license','security','system','transaction','login') NOT NULL DEFAULT 'system' COMMENT 'Módulo o servicio que disparó la alerta',
    
    -- Contenido
    `title` varchar(255) NOT NULL,
    `message` text DEFAULT NULL,
    
    -- Estado de Gestión
    `is_read` tinyint(4) DEFAULT 0 COMMENT '1: Atendida/Leída, 0: Pendiente',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para el centro de mando (Dashboard Admin)
    KEY `idx_sys_alert_unread` (`is_read`, `type`, `created_at` DESC),
    -- Índice para reportes por origen
    KEY `idx_sys_alert_source` (`trigger_source`),
    -- Índice cronológico general
    KEY `idx_sys_alert_date` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
