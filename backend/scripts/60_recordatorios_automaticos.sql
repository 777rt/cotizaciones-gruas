-- =====================================================
-- 📄 Tabla: recordatorios_automaticos
-- 📍 Módulo: Notificaciones / CRM / Operaciones
-- 📝 Descripción: Gestiona las alertas y tareas automáticas 
--    generadas por el sistema (ej: aviso de fin de arriendo, 
--    vencimiento de ofertas o mantenimientos próximos).
-- =====================================================

CREATE TABLE IF NOT EXISTS `recordatorios_automaticos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Clasificación de la Alerta
    `tipo` enum('vencimiento_cotizacion','seguimiento_comercial','fin_arriendo','mantenimiento_programado','pago_pendiente') NOT NULL,
    
    -- Contenido
    `mensaje` varchar(255) NOT NULL,
    `metadata` longtext DEFAULT NULL COMMENT 'Datos extra en JSON para acciones contextuales',
    
    -- Control Temporal
    `fechaRecordatorio` datetime NOT NULL COMMENT 'Momento en que debe dispararse la alerta',
    `prioridad` enum('baja','media','alta','urgente') DEFAULT 'media',
    
    -- Estado de Lectura
    `leido` tinyint(4) DEFAULT 0 COMMENT '1: Leído, 0: Pendiente',
    `fechaLeido` datetime DEFAULT NULL,
    
    -- Relaciones Contextuales
    `cotizacionId` int(11) DEFAULT NULL,
    `equipoId` int(11) DEFAULT NULL,
    
    -- Auditoría (System)
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para el centro de notificaciones (alertas pendientes ordenadas por fecha)
    KEY `idx_rec_pendiente_fecha` (`leido`, `fechaRecordatorio`),
    -- Índice para buscar recordatorios asociados a una cotización
    KEY `idx_rec_cotizacion` (`cotizacionId`),
    -- Índice para buscar alertas de un equipo específico
    KEY `idx_rec_equipo` (`equipoId`),
    -- Índice para filtros por tipo y prioridad
    KEY `idx_rec_tipo_prior` (`tipo`, `prioridad`),
    -- Índice cronológico general
    KEY `idx_rec_created` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
