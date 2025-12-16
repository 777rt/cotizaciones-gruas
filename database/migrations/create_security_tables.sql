-- Crear tabla de configuración de seguridad
CREATE TABLE IF NOT EXISTS `security_config` (
  `id` varchar(36) NOT NULL,
  `firewallEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `autoBackupEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `autoBackupInterval` int NOT NULL DEFAULT 24,
  `backupRetentionDays` int NOT NULL DEFAULT 30,
  `twoFactorEnabled` tinyint(1) NOT NULL DEFAULT 0,
  `auditLogEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `auditLogRetentionDays` int NOT NULL DEFAULT 90,
  `encryptionEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `lastBackupAt` datetime NULL,
  `nextBackupAt` datetime NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Crear tabla de backups
CREATE TABLE IF NOT EXISTS `backups` (
  `id` varchar(36) NOT NULL,
  `filename` varchar(255) NOT NULL,
  `filepath` varchar(500) NULL,
  `size` bigint NOT NULL DEFAULT 0,
  `status` enum('pending','in_progress','completed','failed') NOT NULL DEFAULT 'pending',
  `type` enum('manual','automatic','scheduled') NOT NULL DEFAULT 'manual',
  `description` text NULL,
  `errorMessage` text NULL,
  `duration` int NULL,
  `createdBy` varchar(100) NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `completedAt` datetime NULL,
  PRIMARY KEY (`id`),
  KEY `idx_backup_status` (`status`),
  KEY `idx_backup_created` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Crear tabla de configuración de red
CREATE TABLE IF NOT EXISTS `network_config` (
  `id` varchar(36) NOT NULL,
  `backendPort` int NOT NULL DEFAULT 3000,
  `frontendPort` int NOT NULL DEFAULT 4200,
  `corsEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `corsOrigins` text NOT NULL,
  `apiPrefix` varchar(50) NOT NULL DEFAULT '/api/v1',
  `rateLimitEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `rateLimitMax` int NOT NULL DEFAULT 100,
  `rateLimitWindow` int NOT NULL DEFAULT 15,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar configuración de seguridad por defecto
INSERT INTO `security_config` (
  `id`, 
  `firewallEnabled`, 
  `autoBackupEnabled`, 
  `autoBackupInterval`, 
  `backupRetentionDays`, 
  `twoFactorEnabled`, 
  `auditLogEnabled`, 
  `auditLogRetentionDays`, 
  `encryptionEnabled`, 
  `isActive`
) VALUES (
  UUID(),
  1,
  1,
  24,
  30,
  0,
  1,
  90,
  1,
  1
) ON DUPLICATE KEY UPDATE `id`=`id`;

SELECT 'Tablas de seguridad y backups creadas exitosamente' as mensaje;
