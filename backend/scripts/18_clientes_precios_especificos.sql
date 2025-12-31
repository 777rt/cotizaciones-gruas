-- =====================================================
-- 📄 Tabla: clientes_precios_especificos
-- 📍 Módulo: Ventas / Pricing / CRM
-- 📝 Descripción: Define los precios exactos para equipos 
--    específicos dentro de un convenio o lista de precios.
--    Permite un control granular por tipo de tarifa (día, mes, etc).
-- =====================================================

CREATE TABLE IF NOT EXISTS `clientes_precios_especificos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relaciones (Claves Foráneas)
    `lista_precios_id` int(11) NOT NULL COMMENT 'Relación con la cabecera de la lista de precios',
    `equipo_id` int(11) NOT NULL COMMENT 'ID del equipo al que se le asigna el precio especial',
    
    -- Configuración de Tarifa
    `tipo_tarifa` enum('venta','renta_dia','renta_semana','renta_mes') NOT NULL DEFAULT 'renta_dia' COMMENT 'A qué modalidad de arriendo aplica este precio',
    `precio_especial` decimal(12,2) NOT NULL COMMENT 'Monto neto del precio acordado',
    
    -- Auditoría
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    PRIMARY KEY (`id`),
    -- Evitar duplicidad de precios para un mismo equipo y tipo de tarifa en una lista
    UNIQUE KEY `uq_lista_equipo_tarifa` (`lista_precios_id`, `equipo_id`, `tipo_tarifa`),
    -- Índices para búsquedas rápidas al cotizar
    KEY `idx_precio_especifico_lista` (`lista_precios_id`),
    KEY `idx_precio_especifico_equipo` (`equipo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
