-- =====================================================
-- 📄 Tabla: contratos
-- 📍 Módulo: Comercial / Legal / Formalización
-- 📝 Descripción: Registra los contratos formales generados a 
--    partir de cotizaciones aprobadas. Contiene la información 
--    contractual, plazos, montos y estado de firmas.
-- =====================================================

CREATE TABLE IF NOT EXISTS `contratos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificación del documento
    `codigo` varchar(255) NOT NULL COMMENT 'Código correlativo del contrato (ej: CON-2025-001)',
    `cotizacion_origen_id` int(11) DEFAULT NULL COMMENT 'ID de la cotización que dio origen a este contrato',
    
    -- Snapshots de datos (formato JSON o texto largo)
    `datos_cliente` longtext DEFAULT NULL COMMENT 'Copia de los datos del cliente al momento de la firma',
    `datos_proveedor` longtext DEFAULT NULL COMMENT 'Datos de la empresa proveedora',
    
    -- Vigencia y Condiciones
    `fecha_inicio` date DEFAULT NULL,
    `fecha_termino` date DEFAULT NULL,
    `duracion_minima_dias` int(11) DEFAULT NULL COMMENT 'Plazo mínimo forzoso de arriendo',
    
    -- Valores Financieros
    `monto_mensual_neto` decimal(12,2) NOT NULL DEFAULT 0.00,
    `moneda` varchar(10) DEFAULT 'CLP' COMMENT 'Moneda del contrato (CLP, UF, USD)',
    
    -- Control de Firmas
    `firmado_cliente` tinyint(4) DEFAULT 0 COMMENT '1: Firmado por cliente, 0: Pendiente',
    `fecha_firma_cliente` datetime DEFAULT NULL,
    `firmado_proveedor` tinyint(4) DEFAULT 0 COMMENT '1: Firmado por proveedor, 0: Pendiente',
    
    -- Gestión de Estados
    `estado` varchar(50) DEFAULT 'borrador' COMMENT 'borrador, enviado, firmado, vigente, finalizado, rescindido',
    
    -- Textos Legales y Comentarios
    `observaciones` text DEFAULT NULL,
    `clausulas_legales` text DEFAULT NULL COMMENT 'Cuerpo del contrato o cláusulas especiales anexas',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `creado_por_id` int(11) DEFAULT NULL COMMENT 'ID del usuario que generó el contrato',
    
    PRIMARY KEY (`id`),
    -- El código de contrato debe ser único para evitar duplicidades
    UNIQUE KEY `uq_contrato_codigo` (`codigo`),
    -- Índice para buscar contratos de una cotización específica
    KEY `idx_contrato_cotizacion` (`cotizacion_origen_id`),
    -- Índice para monitorear vencimientos y vigencias
    KEY `idx_contrato_vigencia` (`fecha_inicio`, `fecha_termino`),
    -- Índice para filtrar por estado y firmas
    KEY `idx_contrato_estado_firmas` (`estado`, `firmado_cliente`, `firmado_proveedor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
