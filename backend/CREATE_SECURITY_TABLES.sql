-- ============================================
-- SCRIPT DE CREACIÓN DE TABLAS DE SEGURIDAD
-- Sistema de Cotizaciones de Grúas
-- ============================================

-- Tabla para protección contra Replay Attacks
CREATE TABLE IF NOT EXISTS `request_nonces` (
  `id` varchar(36) NOT NULL,
  `nonce` varchar(255) NOT NULL,
  `timestamp` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `expiresAt` datetime NOT NULL,
  `ipAddress` varchar(45) NULL,
  `userAgent` text NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_nonce` (`nonce`),
  KEY `IDX_expiresAt` (`expiresAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla para detección de bots
CREATE TABLE IF NOT EXISTS `bot_detection_logs` (
  `id` varchar(36) NOT NULL,
  `ipAddress` varchar(45) NOT NULL,
  `userAgent` text NULL,
  `detectionType` varchar(50) NOT NULL COMMENT 'suspicious_ua, no_ua, honeypot, rate_limit',
  `endpoint` varchar(255) NULL,
  `honeypotField` varchar(100) NULL,
  `requestCount` int NOT NULL DEFAULT 1,
  `blocked` tinyint NOT NULL DEFAULT 0,
  `metadata` json NULL,
  `detectedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `IDX_ipAddress` (`ipAddress`),
  KEY `IDX_detectionType` (`detectionType`),
  KEY `IDX_detectedAt` (`detectedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla para auditoría inmutable (blockchain-style)
CREATE TABLE IF NOT EXISTS `immutable_audit_logs` (
  `id` varchar(36) NOT NULL,
  `action` varchar(100) NOT NULL,
  `userId` int NOT NULL,
  `userName` varchar(255) NOT NULL,
  `resourceType` varchar(50) NOT NULL,
  `resourceId` varchar(255) NOT NULL,
  `changes` json NULL,
  `ipAddress` varchar(45) NULL,
  `userAgent` text NULL,
  `metadata` json NULL,
  `blockHash` varchar(64) NOT NULL COMMENT 'SHA-256 hash del bloque',
  `previousHash` varchar(64) NOT NULL COMMENT 'Hash del bloque anterior',
  `immutable` tinyint NOT NULL DEFAULT 1,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_blockHash` (`blockHash`),
  KEY `IDX_userId` (`userId`),
  KEY `IDX_action` (`action`),
  KEY `IDX_resourceType_resourceId` (`resourceType`, `resourceId`),
  KEY `IDX_createdAt` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- VERIFICACIÓN
-- ============================================

SELECT 
    'request_nonces' as tabla,
    COUNT(*) as registros
FROM request_nonces
UNION ALL
SELECT 
    'bot_detection_logs' as tabla,
    COUNT(*) as registros
FROM bot_detection_logs
UNION ALL
SELECT 
    'immutable_audit_logs' as tabla,
    COUNT(*) as registros
FROM immutable_audit_logs;

-- ============================================
-- INSTRUCCIONES
-- ============================================
-- 
-- 1. Ejecutar este script en MySQL:
--    mysql -u root -p cotizaciones_gruas < CREATE_SECURITY_TABLES.sql
--
-- 2. O desde MySQL Workbench:
--    - Abrir este archivo
--    - Ejecutar (Ctrl+Shift+Enter)
--
-- 3. Verificar que las tablas se crearon correctamente
--
-- ============================================
