-- =====================================================
-- 📄 Tabla: comisiones
-- 📍 Módulo: Comercial / Recursos Humanos / Comisiones
-- 📝 Descripción: Gestiona el cálculo y pago de comisiones para 
--    los ejecutivos comerciales. Registra los incentivos por 
--    arriendos, montajes y otros servicios del giro.
-- =====================================================

CREATE TABLE IF NOT EXISTS `comisiones` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relaciones con Actores y Negocio
    -- NOTA: Se incluyen versiones snake_case y camelCase para compatibilidad con TypeORM/ERP
    `usuario_id` int(11) DEFAULT NULL COMMENT 'ID del ejecutivo comercial (snake_case)',
    `usuarioId` int(11) DEFAULT NULL COMMENT 'ID del ejecutivo comercial (camelCase)',
    `cotizacion_id` int(11) DEFAULT NULL COMMENT 'Referencia a la cotización (snake_case)',
    `cotizacionId` int(11) DEFAULT NULL COMMENT 'Referencia a la cotización (camelCase)',
    `cuenta_id` int(11) DEFAULT NULL COMMENT 'ID de la Cuenta/Proyecto (snake_case)',
    `cuentaId` int(11) DEFAULT NULL COMMENT 'ID de la Cuenta/Proyecto (camelCase)',
    
    -- Lógica Financiera
    `monto_base` decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Monto neto sobre el cual se calcula la comisión',
    `porcentaje_comision` decimal(5,2) NOT NULL DEFAULT 0.00 COMMENT 'Alícuota aplicada (ej: 0.50, 1.00)',
    `monto_comision` decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Resultado final del cálculo',
    
    -- Clasificación y Estados
    `tipo_operacion` enum('Arriendo Mensual','Montaje/Desmontaje','Servicio Técnico','Venta Directa') NOT NULL,
    `estado_pago` enum('calculada','aprobada','lista_pago','pagada','anulada') DEFAULT 'calculada',
    
    -- Control de Tiempos
    `fecha_generacion` date DEFAULT NULL COMMENT 'Fecha de cálculo de la comisión',
    `fecha_pago_estimada` date DEFAULT NULL,
    `fecha_liquidacion` date DEFAULT NULL COMMENT 'Fecha real en que se pagó la comisión',
    
    -- Detalles de ejecución
    `observaciones` text DEFAULT NULL,
    `incidencia_reportada` tinyint(4) DEFAULT 0 COMMENT '1: Existe un reclamo o duda sobre el cálculo, 0: Normal',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    PRIMARY KEY (`id`),
    -- Índices para el Dashboard de Comisiones
    KEY `idx_comision_usuario` (`usuario_id`),
    KEY `idx_comision_estado` (`estado_pago`),
    KEY `idx_comision_fecha` (`fecha_generacion`),
    KEY `idx_comision_cuenta` (`cuenta_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
