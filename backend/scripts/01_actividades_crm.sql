-- =====================================================
-- 📄 Tabla: actividades_crm
-- 📍 Módulo: CRM / Seguimiento
-- 📝 Descripción: Registra todas las interacciones, reuniones, 
--    llamadas y visitas relacionadas con clientes y cotizaciones.
-- =====================================================

CREATE TABLE IF NOT EXISTS `actividades_crm` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Tipo de interacción
    `tipo` enum('recordatorio','visita_obra','llamada','reunion','email','propuesta') DEFAULT 'llamada',
    
    -- Información de la actividad
    `titulo` varchar(255) NOT NULL,
    `descripcion` text DEFAULT NULL,
    
    -- Control de tiempos
    `fechaProgramada` datetime DEFAULT NULL,
    `fechaRealizada` datetime DEFAULT NULL,
    `duracionEstimada` int(11) DEFAULT NULL COMMENT 'Duración en minutos',
    
    -- Estados y Prioridades
    `estado` enum('pendiente','completada','vencida','cancelada') DEFAULT 'pendiente',
    `prioridad` enum('baja','media','alta','urgente') DEFAULT 'media',
    
    -- Relaciones (IDs de referencia)
    `cotizacionId` int(11) DEFAULT NULL,
    `clienteId` int(11) DEFAULT NULL,
    `equipoId` int(11) DEFAULT NULL,
    
    -- Responsables y Ubicación
    `asignadoA` varchar(100) DEFAULT NULL COMMENT 'Usuario asignado a la tarea',
    `creadoPor` varchar(100) DEFAULT NULL,
    `ubicacion` varchar(500) DEFAULT NULL COMMENT 'Dirección de visita o link de reunión',
    
    -- Detalle de ejecución
    `participantes` longtext DEFAULT NULL COMMENT 'Lista de asistentes o contactos involucrados',
    `resultadoVisita` longtext DEFAULT NULL COMMENT 'Resumen o minuta de lo ocurrido',
    
    -- Integración con Calendarios Externos
    `googleCalendarEventId` varchar(255) DEFAULT NULL,
    `outlookEventId` varchar(255) DEFAULT NULL,
    `sincronizado` tinyint(4) DEFAULT 0 COMMENT '0: No sincronizado, 1: Sincronizado',
    `ultimaSincronizacion` datetime DEFAULT NULL,
    
    -- Auditoría (System)
    `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índices para optimizar búsquedas frecuentes
    KEY `idx_actividades_cliente` (`clienteId`),
    KEY `idx_actividades_fecha` (`fechaProgramada`),
    KEY `idx_actividades_estado` (`estado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
