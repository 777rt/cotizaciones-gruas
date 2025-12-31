-- =====================================================
-- 📄 Tabla: movimientos_inventario
-- 📍 Módulo: Inventario / ERP / Contabilidad
-- 📝 Descripción: Registra los movimientos contables y físicos 
--    de inventario. Está alineado con la estructura de SAP 
--    (Documento Material) para asegurar la trazabilidad 
--    fiscal y operativa de los activos.
-- =====================================================

CREATE TABLE IF NOT EXISTS `movimientos_inventario` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Datos de Referencia Fiscal/ERP
    `anio_fiscal` int(11) NOT NULL COMMENT 'Año contable del movimiento',
    `documento_material` varchar(20) DEFAULT NULL COMMENT 'Número de documento SAP o correlativo externo',
    `referencia_externa` varchar(50) DEFAULT NULL COMMENT 'Nº Guía de Despacho o Factura asociada',
    
    -- Clasificación
    `tipoMovimiento` varchar(255) NOT NULL COMMENT 'Código o nombre del movimiento (ej: 101 Entrada, 601 Salida)',
    
    -- Actores
    `equipo_id` int(11) NOT NULL,
    `usuario_id` int(11) NOT NULL COMMENT 'ID del usuario que procesó el movimiento',
    
    -- Origen
    `centro_origen_id` int(11) DEFAULT NULL,
    `almacen_origen_id` int(11) DEFAULT NULL,
    
    -- Destino
    `centro_destino_id` int(11) DEFAULT NULL,
    `almacen_destino_id` int(11) DEFAULT NULL,
    
    -- Marca de tiempo contable
    `fecha_contabilizacion` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para auditoría SAP (Año + Documento)
    KEY `idx_inv_mov_sap` (`anio_fiscal`, `documento_material`),
    -- Índice para seguimiento de un equipo específico
    KEY `idx_inv_mov_equipo` (`equipo_id`),
    -- Índice para reportes por fecha de contabilización
    KEY `idx_inv_mov_fecha` (`fecha_contabilizacion`),
    -- Índice para auditoría de usuarios
    KEY `idx_inv_mov_usuario` (`usuario_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
