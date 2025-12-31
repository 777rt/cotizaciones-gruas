-- =====================================================
-- 📄 Tabla: cotizacion_items
-- 📍 Módulo: Ventas / Cotizaciones / Líneas de Detalle
-- 📝 Descripción: Contiene el detalle de cada ítem presupuestado 
--    en la cotización. Maneja la lógica de precios, tipos de 
--    tarifa (arriendo, venta) y métricas de rentabilidad por ítem.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cotizacion_items` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con la Cabecera
    `cotizacion_id` int(11) NOT NULL,
    
    -- Organización y Clasificación
    `orden` int(11) NOT NULL DEFAULT 1 COMMENT 'Posición del ítem en el documento impreso',
    `tipo` enum('equipo','servicio','producto','mano_obra','otro') NOT NULL DEFAULT 'equipo',
    
    -- Referencias Técnicas
    `equipo_id` int(11) DEFAULT NULL COMMENT 'ID del equipo del catálogo (si aplica)',
    `descripcion` text NOT NULL COMMENT 'Nombre o título del ítem',
    `especificaciones` text DEFAULT NULL COMMENT 'Detalles técnicos o condiciones especiales',
    
    -- Cantidad y Medida
    `unidad` varchar(50) NOT NULL COMMENT 'Unidad de medida (ej: Unidad, Días, Mes, Global)',
    `cantidad` decimal(10,2) NOT NULL DEFAULT 1.00,
    
    -- Lógica de Precios y Tarifas
    `precio_unitario` decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Precio pactado final por unidad',
    `descuento` decimal(5,2) DEFAULT 0.00 COMMENT 'Porcentaje de descuento aplicado',
    `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Resultado de (cantidad * precio) - desc',
    `tipo_tarifa` enum('venta','renta_dia','renta_semana','renta_mes','servicio','otro') DEFAULT 'renta_mes',
    
    -- Análisis Financiero y Control de Ajustes
    `precio_base_original` decimal(12,2) DEFAULT NULL COMMENT 'Precio base del catálogo sin ajustes',
    `precio_lista_cliente` decimal(12,2) DEFAULT NULL COMMENT 'Precio sugerido para este cliente específico',
    `precio_minimo` decimal(12,2) DEFAULT NULL COMMENT 'Precio piso permitido antes de requerir aprobación',
    `motivo_ajuste` varchar(255) DEFAULT NULL COMMENT 'Justificación si el precio es menor al sugerido',
    
    -- Rentabilidad y Bloqueo
    `margen_utilidad` decimal(5,2) DEFAULT NULL COMMENT 'Margen calculado para esta línea específica',
    `detalle_rentabilidad` text DEFAULT NULL COMMENT 'Desglose JSON de costos aplicados a este ítem',
    `precio_bloqueado` tinyint(4) DEFAULT 0 COMMENT '1: El precio fue fijado y no se recalcula automáticamente',
    `fecha_bloqueo` timestamp NULL DEFAULT NULL,
    `es_mensual` tinyint(4) DEFAULT 0 COMMENT 'Flag para cálculos de arriendo por periodo mensual',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para cargar todos los ítems de una cotización ordenados
    KEY `idx_item_cot_orden` (`cotizacion_id`, `orden`),
    -- Índice para análisis de equipos más cotizados
    KEY `idx_item_equipo` (`equipo_id`),
    -- Índice para reportes financieros por tipo
    KEY `idx_item_tipo` (`tipo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
