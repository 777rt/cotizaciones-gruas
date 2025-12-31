-- =====================================================
-- 📄 Tabla: backups
-- 📍 Módulo: Sistema / Mantenimiento
-- 📝 Descripción: Registra el historial de copias de seguridad 
--    realizadas en el sistema. Almacena metadatos críticos 
--    para la recuperación de desastres.
-- =====================================================

CREATE TABLE IF NOT EXISTS `backups` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Información del archivo de respaldo
    `filename` varchar(255) NOT NULL COMMENT 'Nombre del archivo generado (ej: backup_20250101.sql)',
    `filepath` varchar(500) NOT NULL COMMENT 'Ruta completa en el sistema de archivos del servidor',
    `size` bigint(20) DEFAULT NULL COMMENT 'Tamaño en bytes',
    
    -- Control de Estado y Tipo
    `status` enum('pending','in_progress','completed','failed') DEFAULT 'pending',
    `type` enum('manual','automatic','scheduled') DEFAULT 'manual',
    
    -- Detalles y Registro de Errores
    `description` text DEFAULT NULL COMMENT 'Nota opcional sobre el motivo o contenido del backup',
    `errorMessage` text DEFAULT NULL COMMENT 'Detalle técnico en caso de que el status sea failed',
    
    -- Métricas de ejecución
    `duration` int(11) DEFAULT NULL COMMENT 'Tiempo que tomó el proceso en milisegundos',
    `createdBy` varchar(100) DEFAULT 'system' COMMENT 'Usuario que disparó la acción',
    
    -- Trazabilidad temporal
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `completedAt` timestamp NULL DEFAULT NULL COMMENT 'Marca el momento exacto de finalización',
    
    PRIMARY KEY (`id`),
    -- Índice para auditoría cronológica
    KEY `idx_backups_date` (`createdAt`),
    -- Índice para filtrar por estado
    KEY `idx_backups_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
