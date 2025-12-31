-- =====================================================
-- 📄 Tabla: network_config
-- 📍 Módulo: Infraestructura / Configuración de Red
-- 📝 Descripción: Almacena parámetros técnicos del servidor, 
--    incluyendo puertos, políticas de CORS y límites de 
--    peticiones (Rate Limiting). Permite ajustar el comportamiento 
--    de la red sin modificar variables de entorno directamente.
-- =====================================================

CREATE TABLE IF NOT EXISTS `network_config` (
    -- Identificador único (UUID)
    `id` varchar(36) NOT NULL,
    
    -- Configuración de Puertos
    `backendPort` int(11) DEFAULT 3000,
    `frontendPort` int(11) DEFAULT 4200,
    
    -- Seguridad CORS (Cross-Origin Resource Sharing)
    `corsEnabled` tinyint(1) DEFAULT 1 COMMENT '1: Habilitado, 0: Deshabilitado',
    `corsOrigins` text DEFAULT NULL COMMENT 'Dominios permitidos separados por comas (* para todos)',
    `apiPrefix` varchar(50) DEFAULT 'api' COMMENT 'Prefijo de las rutas de la API',
    
    -- Protección contra Ataques (Rate Limiting)
    `rateLimitEnabled` tinyint(1) DEFAULT 1 COMMENT '1: Activo, 0: Inactivo',
    `rateLimitMax` int(11) DEFAULT 100 COMMENT 'Máximo de peticiones permitidas por ventana',
    `rateLimitWindow` int(11) DEFAULT 900 COMMENT 'Ventana de tiempo en segundos (ej: 900s = 15min)',
    
    -- Control de Estado
    `isActive` tinyint(1) DEFAULT 1 COMMENT '1: Configuración vigente, 0: Por defecto/Inactiva',
    
    -- Auditoría (System)
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para verificar rápidamente la configuración activa
    KEY `idx_net_active` (`isActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
