-- =====================================================
-- 📄 Tabla: integration_logs
-- 📍 Módulo: Sistema / Monitor de Integraciones
-- 📝 Descripción: Registra el detalle de cada transacción o 
--    llamada realizada a sistemas externos. Permite medir la 
--    latencia y diagnosticar fallas en las comunicaciones (SAP, ERP, etc).
-- =====================================================

CREATE TABLE IF NOT EXISTS `integration_logs` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Origen y Acción
    `systemName` varchar(255) NOT NULL COMMENT 'Nombre del sistema afectado (ej: SAP, CRM)',
    `action` varchar(255) NOT NULL COMMENT 'Operación realizada (ej: SYNC_EQUIPOS, POST_INVOICE)',
    
    -- Resultado y Desempeño
    `status` varchar(255) NOT NULL COMMENT 'Resultado técnico (ej: 200 OK, 500 error, timeout)',
    `latencyMs` int(11) DEFAULT NULL COMMENT 'Tiempo de respuesta en milisegundos',
    
    -- Información de Depuración
    `details` text DEFAULT NULL COMMENT 'Respuesta completa o detalle del error',
    
    -- Marca de tiempo
    `timestamp` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para auditar por sistema y fecha
    KEY `idx_int_log_sys_date` (`systemName`, `timestamp` DESC),
    -- Índice para monitorear latencias altas
    KEY `idx_int_log_latency` (`latencyMs`),
    -- Índice para buscar fallas rápidamente
    KEY `idx_int_log_status` (`status`),
    -- Índice cronológico general
    KEY `idx_int_log_chrono` (`timestamp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
