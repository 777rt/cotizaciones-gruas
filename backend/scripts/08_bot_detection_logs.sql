-- =====================================================
-- 📄 Tabla: bot_detection_logs
-- 📍 Módulo: Seguridad / Firewall de Aplicación
-- 📝 Descripción: Registra actividad sospechosa detectada por el 
--    sistema de seguridad. Almacena IPs bloqueadas y motivos 
--    de detección para prevenir ataques de fuerza bruta o scrapping.
-- =====================================================

CREATE TABLE IF NOT EXISTS `bot_detection_logs` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Datos de conexión
    `ipAddress` varchar(45) NOT NULL COMMENT 'Dirección IP detectada (Soporta IPv4 e IPv6)',
    `userAgent` text DEFAULT NULL COMMENT 'Identificador del navegador o cliente detectado',
    
    -- Lógica de bloqueo
    `detectionReason` varchar(100) NOT NULL COMMENT 'Motivo del bloqueo (ej: Too many requests, brute force)',
    `blockedUntil` timestamp NULL DEFAULT NULL COMMENT 'Fecha y hora hasta la cual la IP permanecerá bloqueada',
    
    -- Auditoría
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para búsquedas rápidas de bloqueo activo
    KEY `idx_bot_ip` (`ipAddress`),
    KEY `idx_bot_expiry` (`blockedUntil`),
    KEY `idx_bot_created` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
