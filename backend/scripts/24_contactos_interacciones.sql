-- =====================================================
-- 📄 Tabla: contactos_interacciones
-- 📍 Módulo: Clientes / CRM / Bitácora
-- 📝 Descripción: Registra el historial detallado de todas las 
--    comunicaciones sostenidas con un contacto. Permite la 
--    trazabilidad de la gestión comercial y operativa.
-- =====================================================

CREATE TABLE IF NOT EXISTS `contactos_interacciones` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Clasificación de la Interacción
    `tipo` enum('Llamada','Visita a Obra','Correo Electrónico','WhatsApp','Reunión','Otro') NOT NULL DEFAULT 'Llamada',
    
    -- Contenido
    `detalle` text DEFAULT NULL COMMENT 'Minuta o resumen de lo conversado',
    `fecha` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Momento exacto en que ocurrió la interacción',
    
    -- Actores involucrados
    `contactoId` int(11) NOT NULL COMMENT 'ID del contacto del cliente con quien se habló',
    `usuarioId` int(11) NOT NULL COMMENT 'ID del usuario del sistema (ejecutivo) que realizó la gestión',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para ver la bitácora cronológica de un contacto
    KEY `idx_inter_contacto_fecha` (`contactoId`, `fecha` DESC),
    -- Índice para reportes de gestión por ejecutivo (usuario)
    KEY `idx_inter_usuario` (`usuarioId`),
    -- Índice para búsquedas por tipo de gestión
    KEY `idx_inter_tipo` (`tipo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
