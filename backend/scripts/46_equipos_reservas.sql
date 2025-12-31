-- =====================================================
-- 📄 Tabla: equipos_reservas
-- 📍 Módulo: Equipos / Logística / Disponibilidad
-- 📝 Descripción: Gestiona el bloqueo temporal de equipos 
--    para obras específicas. Permite diferenciar entre reservas 
--    "blandas" (borradores de ofertas) y "duras" (contratos firmados).
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipos_reservas` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relaciones con Actores y Negocio
    `equipo_id` int(11) NOT NULL COMMENT 'ID del equipo reservado',
    `obra_id` int(11) NOT NULL COMMENT 'ID de la obra o proyecto que reserva',
    
    -- Control de Tiempos
    `fecha_inicio` datetime NOT NULL COMMENT 'Inicio del periodo de arriendo/reserva',
    `fecha_fin` datetime NOT NULL COMMENT 'Fin estimado del periodo',
    `fecha_expiracion` datetime DEFAULT NULL COMMENT 'Fecha límite para que la reserva pase a DURA o expire',
    
    -- Clasificación y Estado
    `estado` enum('ACTIVA','PROGRAMADA','CANCELADA') DEFAULT 'PROGRAMADA',
    `tipo` enum('BLANDA','DURA') DEFAULT 'BLANDA' COMMENT 'BLANDA: En negociación, DURA: Confirmado/Firma',
    
    -- Trazabilidad del Origen
    `documento_origen_id` int(11) DEFAULT NULL COMMENT 'ID de la cotización o contrato origen',
    `documento_origen_tipo` varchar(50) DEFAULT NULL COMMENT 'Tipo: cotizacion, contrato, orden_servicio',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para verificar conflictos de disponibilidad rápidos
    KEY `idx_res_equipo_fechas` (`equipo_id`, `fecha_inicio`, `fecha_fin`),
    -- Índice para búsquedas por obra
    KEY `idx_res_obra` (`obra_id`),
    -- Índice para monitorear expiración de reservas blandas
    KEY `idx_res_expira` (`fecha_expiracion`, `tipo`),
    -- Índice para trazabilidad por documento
    KEY `idx_res_origen` (`documento_origen_tipo`, `documento_origen_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
