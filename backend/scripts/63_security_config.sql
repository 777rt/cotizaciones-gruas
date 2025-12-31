-- =====================================================
-- 📄 Tabla: security_config
-- 📍 Módulo: Configuración / Seguridad / Backups
-- 📝 Descripción: Centraliza las políticas de seguridad del 
--    sistema, incluyendo la gestión de respaldos automáticos, 
--    retención de logs y seguridad de acceso (2FA).
-- =====================================================

CREATE TABLE IF NOT EXISTS `security_config` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Configuración de Resguardos (Backups)
    `autoBackupEnabled` tinyint(1) DEFAULT 1 COMMENT '1: Habilitado, 0: Deshabilitado',
    `autoBackupInterval` int(11) DEFAULT 24 COMMENT 'Intervalo de backup en horas',
    `backupRetentionDays` int(11) DEFAULT 30 COMMENT 'Días que se conservan los archivos de backup antes de ser purgados',
    `lastBackupAt` timestamp NULL DEFAULT NULL COMMENT 'Fecha del último respaldo exitoso',
    `nextBackupAt` timestamp NULL DEFAULT NULL COMMENT 'Próxima ejecución programada',
    
    -- Políticas de Acceso y Datos
    `firewallEnabled` tinyint(1) DEFAULT 1 COMMENT '1: Filtro de IPs activo, 0: Inactivo',
    `twoFactorEnabled` tinyint(4) DEFAULT 0 COMMENT '1: Requerir 2FA para todos los usuarios, 0: Opcional',
    `encryptionEnabled` tinyint(1) DEFAULT 1 COMMENT '1: Datos sensibles encriptados en reposo, 0: Plano',
    
    -- Políticas de Auditoría
    `auditLogEnabled` tinyint(1) DEFAULT 1 COMMENT '1: Registro detallado operativo, 0: Logs básicos',
    `auditLogRetentionDays` int(11) DEFAULT 90 COMMENT 'Días de permanencia de registros de auditoría',
    
    -- Control de Estado
    `isActive` tinyint(1) DEFAULT 1 COMMENT '1: Configuración vigente, 0: Inactiva',
    
    -- Auditoría (System)
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para verificar la configuración activa
    KEY `idx_sec_active` (`isActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
