-- =====================================================
-- 📄 Tabla: integration_config
-- 📍 Módulo: Sistema / Integraciones Externas
-- 📝 Descripción: Almacena la configuración de conexión con 
--    sistemas externos (SAP, Salesforce, PowerBI, etc.). 
--    Gestiona rutas de API y frecuencias de sincronización.
-- =====================================================

CREATE TABLE IF NOT EXISTS `integration_config` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Definición del Sistema
    `systemName` varchar(255) NOT NULL COMMENT 'Nombre del sistema externo (ej: SAP_ERP, GOOGLE_CALENDAR)',
    `type` varchar(255) DEFAULT 'REST_API' COMMENT 'Tipo de integración (ej: REST, SOAP, WEBHOOK)',
    
    -- Configuración de Red
    `endpointUrl` varchar(255) NOT NULL COMMENT 'URL base o específica para la integración',
    
    -- Control de Estados y Frecuencia
    `isActive` tinyint(4) DEFAULT 1 COMMENT '1: Sincronización habilitada, 0: Pausada',
    `syncIntervalSeconds` int(11) DEFAULT 3600 COMMENT 'Intervalo de ejecución automática en segundos',
    
    -- Monitor de Salud (Health Check)
    `lastSyncStatus` varchar(255) DEFAULT NULL COMMENT 'Resultado de la última ejecución (Success, Error, Partial)',
    `lastSyncAt` datetime(6) DEFAULT NULL COMMENT 'Marca de tiempo del último intento de comunicación',
    
    PRIMARY KEY (`id`),
    -- El nombre del sistema suele ser un identificador único para la lógica del backend
    UNIQUE KEY `uq_int_sys_name` (`systemName`),
    -- Índice para monitorear estados de salud de las integraciones
    KEY `idx_int_status_health` (`isActive`, `lastSyncStatus`),
    -- Índice por fecha para reportes de actividad
    KEY `idx_int_last_sync` (`lastSyncAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
