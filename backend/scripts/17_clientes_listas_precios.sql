-- =====================================================
-- 📄 Tabla: clientes_listas_precios
-- 📍 Módulo: Ventas / Pricing / CRM
-- 📝 Descripción: Gestiona listas de precios especiales y 
--    acuerdos comerciales personalizados por cliente. 
--    Permite aplicar descuentos por porcentaje o montos fijos.
-- =====================================================

CREATE TABLE IF NOT EXISTS `clientes_listas_precios` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Cliente
    `cliente_id` int(10) unsigned DEFAULT NULL COMMENT 'ID del cliente al que aplica este acuerdo (nulo si es para todos)',
    
    -- Identificación de la lista
    `nombre` varchar(100) NOT NULL COMMENT 'Nombre del acuerdo (ej: Convenio Constructora X)',
    `descripcion` text DEFAULT NULL,
    
    -- Lógica de Aplicación
    `tipo_ajuste` enum('porcentaje','monto_fijo','precio_especial') NOT NULL DEFAULT 'porcentaje',
    `aplica_a` enum('todos','categoria','equipo_especifico') NOT NULL DEFAULT 'todos' COMMENT 'Alcance del descuento',
    `categoria_equipo` varchar(50) DEFAULT NULL COMMENT 'Categoría afectada si aplica_a es categoria',
    
    -- Valores de Descuento
    `descuento_porcentaje` decimal(5,2) DEFAULT NULL COMMENT 'Valor de 0.00 a 100.00',
    `descuento_monto` decimal(12,2) DEFAULT NULL COMMENT 'Valor fijo a descontar o precio final',
    
    -- Orden de ejecución y vigencia
    `prioridad` int(11) DEFAULT 1 COMMENT 'Orden en caso de múltiples listas (mayor num = más prioridad)',
    `fecha_inicio` date DEFAULT NULL,
    `fecha_fin` date DEFAULT NULL,
    
    -- Control de Estado
    `activo` tinyint(1) DEFAULT 1 COMMENT '1: Habilitada para usar en cotizaciones, 0: Pausada',
    
    -- Auditoría
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `creado_por` int(11) DEFAULT NULL COMMENT 'ID del usuario que configuró esta regla de negocio',
    
    PRIMARY KEY (`id`),
    -- Índice para buscar acuerdos por cliente
    KEY `idx_lista_cliente` (`cliente_id`),
    -- Índice para verificar vigencias rápidas
    KEY `idx_lista_vigencia` (`fecha_inicio`, `fecha_fin`),
    -- Índice por prioridad para la lógica de cálculo
    KEY `idx_lista_prioridad` (`prioridad` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
