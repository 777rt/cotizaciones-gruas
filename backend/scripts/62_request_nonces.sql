-- =====================================================
-- 📄 Tabla: request_nonces
-- 📍 Módulo: Seguridad / Autenticación / API Protection
-- 📝 Descripción: Almacena tokens de un solo uso (nonces) para 
--    prevenir ataques de replicación (replay attacks) y asegurar 
--    la integridad de peticiones críticas.
-- =====================================================

CREATE TABLE IF NOT EXISTS `request_nonces` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Token de Seguridad
    `nonce` varchar(255) NOT NULL COMMENT 'Valor único generado para una petición específica',
    
    -- Metadatos de la Petición
    `timestamp` datetime(6) NOT NULL COMMENT 'Momento en que se generó o utilizó el nonce',
    `expiresAt` datetime NOT NULL COMMENT 'Fecha y hora en que el nonce deja de ser válido',
    
    -- Trazabilidad de Origen
    `ipAddress` varchar(45) DEFAULT NULL COMMENT 'Dirección IP desde la que se recibió la petición (IPv4/IPv6)',
    `userAgent` text DEFAULT NULL COMMENT 'Firma del navegador o cliente que realizó la petición',
    
    -- Auditoría (System)
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El nonce debe ser único para cumplir su propósito de "Number used ONCE"
    UNIQUE KEY `uq_nonce_value` (`nonce`),
    -- Índice para que el proceso de limpieza (GC) elimine nonces expirados eficientemente
    KEY `idx_nonce_expiration` (`expiresAt`),
    -- Índice para auditoría por IP
    KEY `idx_nonce_ip` (`ipAddress`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
