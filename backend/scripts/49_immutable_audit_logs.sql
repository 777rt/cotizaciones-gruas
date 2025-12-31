-- =====================================================
-- 📄 Tabla: immutable_audit_logs
-- 📍 Módulo: Seguridad / Auditoría Forense
-- 📝 Descripción: Registro de auditoría de alta seguridad e inmutable. 
--    Implementa una cadena de hashes (similar a un ledger) donde 
--    cada registro referencia al anterior, garantizando que los 
--    logs no han sido alterados manualmente.
-- =====================================================

CREATE TABLE IF NOT EXISTS `immutable_audit_logs` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Información de la Acción
    `action` varchar(100) NOT NULL COMMENT 'Acción realizada (ej: DELETE_CONTRACT, CHANGE_PRICE)',
    `resource_type` varchar(50) NOT NULL COMMENT 'Entidad afectada (ej: Contrato, Cotización)',
    `resource_id` varchar(255) NOT NULL COMMENT 'ID del recurso afectado',
    
    -- Actor
    `user_id` int(11) NOT NULL,
    `user_name` varchar(255) DEFAULT NULL,
    `ip_address` varchar(45) DEFAULT NULL,
    `user_agent` text DEFAULT NULL,
    
    -- Contenido y Auditoría Diferencial
    `changes` longtext DEFAULT NULL COMMENT 'JSON con los cambios realizados (antes vs después)',
    `metadata` longtext DEFAULT NULL COMMENT 'Contexto adicional de la operación',
    
    -- Seguridad e Integridad (Ledger Logic)
    `block_hash` varchar(64) NOT NULL COMMENT 'Hash SHA-256 del contenido actual + previous_hash',
    `previous_hash` varchar(64) NOT NULL COMMENT 'Hash del registro cronológico anterior',
    `immutable` tinyint(4) DEFAULT 1 COMMENT 'Flag de inmutabilidad (siempre 1 en inserts)',
    
    -- Marca de tiempo (Sistema)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para verificar la cadena de confianza
    UNIQUE KEY `uq_audit_block_hash` (`block_hash`),
    KEY `idx_audit_prev_hash` (`previous_hash`),
    -- Índices para búsqueda forense
    KEY `idx_audit_resource` (`resource_type`, `resource_id`),
    KEY `idx_audit_user` (`user_id`),
    KEY `idx_audit_action` (`action`),
    KEY `idx_audit_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
