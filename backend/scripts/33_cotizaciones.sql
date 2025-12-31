-- =====================================================
-- 📄 Tabla: cotizaciones
-- 📍 Módulo: Ventas / Núcleo del Sistema (Core)
-- 📝 Descripción: Tabla maestra que centraliza toda la información 
--    de las propuestas comerciales. Contiene datos técnicos de las 
--    grúas, desglose de costos de transporte, montaje, seguros, 
--    cláusulas legales y estados de firma. Es la tabla más extensa 
--    del sistema debido al alto nivel de detalle requerido para las ofertas.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cotizaciones` (
    -- 🆔 Identificación Básica
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `codigo` varchar(50) NOT NULL COMMENT 'Código único de negocio (ej: COT-2025-001)',
    `numero` int(11) NOT NULL COMMENT 'Correlativo interno',
    `version` int(11) DEFAULT 1 COMMENT 'Número de revisión actual',
    `etiqueta_interna` varchar(100) DEFAULT NULL COMMENT 'Alias para identificación rápida',
    
    -- 👥 Relaciones y Actores
    `cliente_id` int(11) NOT NULL,
    `obra_id` int(11) DEFAULT NULL COMMENT 'Relación con el proyecto o cuenta específica',
    `creado_por_id` int(11) NOT NULL,
    `aprobado_por_id` int(11) DEFAULT NULL,
    `responsable_firma` varchar(200) DEFAULT NULL,

    -- 🏗️ Datos de la Obra y Contacto Directo
    `direccion_obra` text DEFAULT NULL,
    `contacto_nombre` varchar(200) DEFAULT NULL,
    `contacto_fono` varchar(50) DEFAULT NULL,
    `contacto_email` varchar(100) DEFAULT NULL,
    
    -- 📅 Fechas y Vigencia
    `fecha_emision` date DEFAULT NULL,
    `fecha_vigencia` date DEFAULT NULL COMMENT 'Fecha hasta la cual la oferta es válida',
    `validez_dias` int(11) DEFAULT 15,
    `fecha_aprobacion` timestamp NULL DEFAULT NULL,
    `vigencia_texto` varchar(200) DEFAULT NULL,
    
    -- 🚦 Estado y Control Comercial
    `estado` enum('borrador','en_evaluacion','observada','validada_tecnica','generada','negociacion','aprobada','rechazada','vencida') DEFAULT 'borrador',
    `precios_bloqueados` tinyint(4) DEFAULT 0 COMMENT '1: No permite recalcular precios automáticamente',
    `fecha_bloqueo_precios` timestamp NULL DEFAULT NULL,
    `revision_precios` tinyint(4) DEFAULT 0,
    
    -- 💰 Totales Financieros
    `moneda` varchar(10) DEFAULT 'CLP',
    `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
    `iva` decimal(5,2) DEFAULT 19.00,
    `total` decimal(12,2) NOT NULL DEFAULT 0.00,
    `requiere_factura` tinyint(4) DEFAULT 1,
    `valores_incluyen_iva` tinyint(4) DEFAULT 0,
    
    -- 📑 Condiciones de Pago y Entrega
    `forma_pago` text DEFAULT NULL,
    `condiciones_pago_detalle` text DEFAULT NULL,
    `plazo_entrega` varchar(200) DEFAULT NULL,
    `garantia` varchar(200) DEFAULT NULL,
    `tiempo_estimado_arriendo` varchar(100) DEFAULT NULL,
    `orden_compra_cliente` varchar(100) DEFAULT NULL,
    `cuenta_bancaria_datos` text DEFAULT NULL,

    -- 🏗️ Especificaciones Técnicas del Equipo (Snapshot para el PDF)
    `tipo_grua` varchar(100) DEFAULT NULL,
    `modelo_grua` varchar(150) DEFAULT NULL,
    `capacidad_grua` decimal(10,2) DEFAULT NULL COMMENT 'Tonelaje',
    `altura_maxima` decimal(10,2) DEFAULT NULL,
    `alcance_maximo` decimal(10,2) DEFAULT NULL,
    `anio_fabricacion` int(11) DEFAULT NULL,
    `antiguedad_equipo` int(11) DEFAULT NULL,
    `alimentacion` varchar(100) DEFAULT NULL COMMENT 'Ej: Trifásica 380V',
    `tipo_combustible` varchar(50) DEFAULT NULL,
    `potencia_nominal` decimal(10,2) DEFAULT NULL,
    `espacio_montaje` varchar(200) DEFAULT NULL,
    `certificacion_maquina_vigente` tinyint(4) DEFAULT 0,
    `fecha_vencimiento_inspeccion_oca` date DEFAULT NULL,
    `implementos_adicionales` text DEFAULT NULL,
    `certificados_tecnicos` text DEFAULT NULL,
    
    -- 🚚 Logística y Transporte
    `transporte_costo` decimal(12,2) DEFAULT 0.00,
    `transporte_plazo` varchar(100) DEFAULT NULL,
    `transporte_detalle` text DEFAULT NULL,
    `transporte_regreso_incluido` tinyint(4) DEFAULT 0,
    `transporte_recargo_finde` decimal(5,2) DEFAULT 0.00,
    
    -- 🔧 Montaje y Desmontaje
    `montaje_costo` decimal(12,2) DEFAULT 0.00,
    `desmontaje_costo` decimal(12,2) DEFAULT 0.00,
    `montaje_tiempo_estimado` varchar(100) DEFAULT NULL,
    `montaje_altura_base` decimal(10,2) DEFAULT NULL,
    `montaje_recargo_altura` decimal(12,2) DEFAULT 0.00,
    `montaje_recargo_finde` decimal(5,2) DEFAULT 0.00,
    `plan_montaje_incluido` tinyint(4) DEFAULT 0,
    `revision_estructural_terreno` tinyint(4) DEFAULT 0,
    
    -- 👷 Personal y Viáticos
    `viaticos_cuadrilla` decimal(12,2) DEFAULT 0.00,
    `viaticos_dias` int(11) DEFAULT NULL,
    `incluye_operador` tinyint(4) DEFAULT 0,
    `operador_tarifa_diaria` decimal(12,2) DEFAULT 0.00,
    `operador_tarifa_mensual` decimal(12,2) DEFAULT 0.00,
    `operador_hora_extra_lv` decimal(12,2) DEFAULT 0.00,
    `operador_hora_extra_finde` decimal(12,2) DEFAULT 0.00,
    `operador_observaciones` text DEFAULT NULL,
    
    -- ⚡ Suministros (Energía/Combustible)
    `combustible_incluido` tinyint(4) DEFAULT 0,
    `combustible_costo_estimado` decimal(12,2) DEFAULT 0.00,
    `combustible_consumo_diario` decimal(10,2) DEFAULT NULL,
    `combustible_observaciones` text DEFAULT NULL,
    `energia_incluida` tinyint(4) DEFAULT 0,
    `generador_electrico_costo` decimal(12,2) DEFAULT 0.00,

    -- 💵 Estructura de Tarifas (Arriendo)
    `tarifa_diaria` decimal(12,2) DEFAULT 0.00,
    `tarifa_semanal` decimal(12,2) DEFAULT 0.00,
    `tarifa_mensual` decimal(12,2) DEFAULT 0.00,
    `descuento_semanal` decimal(5,2) DEFAULT 0.00,
    `descuento_mensual` decimal(5,2) DEFAULT 0.00,
    `hora_extra_lv` decimal(12,2) DEFAULT 0.00,
    `hora_extra_sabado` decimal(12,2) DEFAULT 0.00,
    `hora_extra_domingo_festivo` decimal(12,2) DEFAULT 0.00,
    `tarifa_sabado_manana` decimal(12,2) DEFAULT 0.00,
    `recargo_nocturno` decimal(5,2) DEFAULT 0.00,
    `recargo_festivo` decimal(5,2) DEFAULT 0.00,
    `permite_reajuste_tarifa` tinyint(4) DEFAULT 0,
    `recargo_altura_extra` decimal(5,2) DEFAULT 0.00,
    `metros_altura_extra` decimal(10,2) DEFAULT NULL,

    -- 🛡️ Seguros y Riesgos
    `seguro_equipo_incluido` tinyint(4) DEFAULT 0,
    `seguro_operador_incluido` tinyint(4) DEFAULT 0,
    `seguro_responsabilidad_civil` decimal(12,2) DEFAULT 0.00,
    `seguro_observaciones` text DEFAULT NULL,
    `exigencias_prevencion_riesgos` text DEFAULT NULL,
    `condiciones_entrega_segura` text DEFAULT NULL,

    -- ⚖️ Cláusulas Legales
    `clausula_responsabilidad` text DEFAULT NULL,
    `clausula_penalizaciones` text DEFAULT NULL,
    `clausula_sustitucion` text DEFAULT NULL,
    `clausula_reajuste` text DEFAULT NULL,
    `clausula_arbitraje` text DEFAULT NULL,
    `clausula_fuerza_mayor` text DEFAULT NULL,
    `condiciones_adicionales` text DEFAULT NULL,
    `otros_cargos` text DEFAULT NULL,

    -- 🏢 Datos del Proveedor (Snapshot Emisor)
    `proveedor_razon_social` varchar(150) DEFAULT NULL,
    `proveedor_rut` varchar(20) DEFAULT NULL,
    `proveedor_giro` varchar(100) DEFAULT NULL,
    `proveedor_direccion` varchar(255) DEFAULT NULL,
    `proveedor_telefono` varchar(50) DEFAULT NULL,
    `proveedor_email` varchar(100) DEFAULT NULL,

    -- 🏢 Datos del Cliente (Snapshot Receptor)
    `cliente_rut` varchar(20) DEFAULT NULL,
    `cliente_razon_social` varchar(150) DEFAULT NULL,
    `cliente_giro` varchar(100) DEFAULT NULL,
    `cliente_direccion` varchar(255) DEFAULT NULL,
    `cliente_contacto_nombre` varchar(150) DEFAULT NULL,
    `cliente_contacto_email` varchar(100) DEFAULT NULL,
    `cliente_contacto_fono` varchar(50) DEFAULT NULL,

    -- 🤝 Responsabilidades Operativas (Matriz Raci)
    `resp_mantencion_preventiva` tinyint(4) DEFAULT 0 COMMENT '1: Proveedor, 0: Cliente',
    `resp_repuestos_desgaste` tinyint(4) DEFAULT 0,
    `resp_operador_haberes` tinyint(4) DEFAULT 0,
    `resp_combustible_abastecimiento` tinyint(4) DEFAULT 0,
    `resp_permisos_obra` tinyint(4) DEFAULT 0,
    `resp_entrega_epp` tinyint(4) DEFAULT 0,
    `resp_examenes_induccion` tinyint(4) DEFAULT 0,
    
    -- 🖋️ Seguimiento de Firmas y Validación
    `lugar_emision` varchar(100) DEFAULT 'Santiago',
    `firma_cliente_nombre` varchar(150) DEFAULT NULL,
    `firma_cliente_cargo` varchar(100) DEFAULT NULL,
    `firma_cliente_fecha` date DEFAULT NULL,
    `firma_cliente_rut` varchar(20) DEFAULT NULL,
    `firma_cliente_comentario` text DEFAULT NULL,
    `firma_proveedor_nombre` varchar(150) DEFAULT NULL,
    `firma_proveedor_cargo` varchar(100) DEFAULT NULL,
    `firma_proveedor_imagen_url` varchar(255) DEFAULT NULL,

    -- 📋 Otros y Notas Finales
    `requerimientos` text DEFAULT NULL,
    `notas` text DEFAULT NULL,
    `observaciones` text DEFAULT NULL,
    `certificaciones_adicionales` text DEFAULT NULL,
    
    -- 🛠️ Auditoría y Sistema
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    `deleted_at` timestamp NULL DEFAULT NULL,
    
    PRIMARY KEY (`id`),
    -- Índices para búsqueda de alto rendimiento
    UNIQUE KEY `uq_cotizacion_codigo` (`codigo`),
    KEY `idx_cot_cliente` (`cliente_id`),
    KEY `idx_cot_estado` (`estado`),
    KEY `idx_cot_emision` (`fecha_emision`),
    KEY `idx_cot_creador` (`creado_por_id`),
    -- Índice para reportes de modelos más cotizados
    KEY `idx_cot_modelo` (`modelo_grua`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
