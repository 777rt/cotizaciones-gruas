-- Crear tabla actividades_crm
CREATE TABLE IF NOT EXISTS `actividades_crm` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tipo` enum('recordatorio','visita_obra','llamada','reunion','email','propuesta') NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `descripcion` text,
  `fechaProgramada` datetime NOT NULL,
  `fechaRealizada` datetime DEFAULT NULL,
  `estado` enum('pendiente','completada','vencida','cancelada') NOT NULL DEFAULT 'pendiente',
  `prioridad` enum('baja','media','alta','urgente') NOT NULL DEFAULT 'media',
  `cotizacionId` int DEFAULT NULL,
  `clienteId` int DEFAULT NULL,
  `equipoId` int DEFAULT NULL,
  `asignadoA` varchar(100) DEFAULT NULL,
  `creadoPor` varchar(100) DEFAULT NULL,
  `ubicacion` varchar(500) DEFAULT NULL,
  `duracionEstimada` int DEFAULT NULL,
  `participantes` json DEFAULT NULL,
  `resultadoVisita` json DEFAULT NULL,
  `googleCalendarEventId` varchar(255) DEFAULT NULL,
  `outlookEventId` varchar(255) DEFAULT NULL,
  `sincronizado` tinyint NOT NULL DEFAULT '0',
  `ultimaSincronizacion` datetime DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Crear tabla recordatorios_automaticos
CREATE TABLE IF NOT EXISTS `recordatorios_automaticos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tipo` enum('vencimiento_cotizacion','seguimiento_comercial','fin_arriendo','mantenimiento_programado','pago_pendiente') NOT NULL,
  `mensaje` varchar(255) NOT NULL,
  `fechaRecordatorio` datetime NOT NULL,
  `prioridad` enum('baja','media','alta','urgente') NOT NULL DEFAULT 'media',
  `leido` tinyint NOT NULL DEFAULT '0',
  `fechaLeido` datetime DEFAULT NULL,
  `cotizacionId` int DEFAULT NULL,
  `equipoId` int DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
