-- =====================================================
-- 📄 Tabla: registros_horas
-- 📍 Módulo: Operaciones / Control de Equipos / Mantenimiento
-- 📝 Descripción: Almacena los registros diarios de uso de la 
--    maquinaria (horómetros). Es la base para el cobro de 
--    horas extra y para la programación de mantenimientos 
--    preventivos basados en uso real.
-- =====================================================

CREATE TABLE IF NOT EXISTS `registros_horas` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relaciones Operativas
    `equipo_id` int(11) NOT NULL COMMENT 'ID del equipo que trabajó',
    `orden_trabajo_id` int(11) DEFAULT NULL COMMENT 'OT vinculada al trabajo realizado',
    
    -- Control de Tiempos y Uso
    `fecha` date NOT NULL COMMENT 'Fecha del registro de horas',
    `horometro_inicial` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Lectura del horómetro al inicio del turno',
    `horometro_final` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Lectura del horómetro al finalizar el turno',
    `horas_trabajadas` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Total de horas efectivas (calculado o reportado)',
    
    -- Observaciones y Responsabilidad
    `observaciones` text DEFAULT NULL,
    `reportado_por_id` int(11) NOT NULL COMMENT 'ID del usuario (operador o supervisor) que reporta',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para historial de uso de un equipo ordenado por fecha
    KEY `idx_reg_horas_equipo_fecha` (`equipo_id`, `fecha` DESC),
    -- Índice para auditoría de horas por orden de trabajo
    KEY `idx_reg_horas_ot` (`orden_trabajo_id`),
    -- Índice para reportes de desempeño de operadores/reportadores
    KEY `idx_reg_horas_reportado` (`reportado_por_id`),
    -- Índice para resúmenes mensuales de facturación
    KEY `idx_reg_horas_fecha` (`fecha`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
