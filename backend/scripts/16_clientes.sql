-- =====================================================
-- 📄 Tabla: clientes
-- 📍 Módulo: Comercial / Gestión de Clientes
-- 📝 Descripción: Almacena la información de los clientes (Empresas),
--    incluyendo datos fiscales (RUT, Razón Social) y de contacto.
-- =====================================================

CREATE TABLE IF NOT EXISTS `clientes` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Datos Fiscales (Críticos para Cotizaciones y Facturación)
    `rut` varchar(12) NOT NULL COMMENT 'Rol Único Tributario del cliente (ej: 12.345.678-9)',
    `razon_social` varchar(150) NOT NULL COMMENT 'Nombre legal de la empresa',
    `nombre_fantasia` varchar(150) DEFAULT NULL COMMENT 'Nombre comercial público',
    `giro` varchar(100) DEFAULT NULL COMMENT 'Actividad económica declarada',
    
    -- Contacto Comercial Directo
    `email` varchar(150) DEFAULT NULL COMMENT 'Email principal de la empresa',
    `telefono` varchar(20) DEFAULT NULL COMMENT 'Teléfono central',
    `direccion` varchar(200) DEFAULT NULL COMMENT 'Casa matriz o dirección fiscal',
    
    -- Ubicación Geográfica (Chile)
    `comuna` varchar(100) DEFAULT NULL,
    `ciudad` varchar(100) DEFAULT NULL,
    `region` varchar(100) DEFAULT NULL,
    
    -- Persona de Contacto Principal (Operativo/Ventas)
    `contacto_nombre` varchar(100) DEFAULT NULL,
    `contacto_email` varchar(150) DEFAULT NULL,
    `contacto_telefono` varchar(20) DEFAULT NULL,
    
    -- Estado y Auditoría
    `estado` enum('activo','inactivo','bloqueado') DEFAULT 'activo',
    `creado_por` int(11) DEFAULT NULL COMMENT 'ID del usuario que registró al cliente',
    `actualizado_por` int(11) DEFAULT NULL COMMENT 'ID del usuario que realizó la última edición',
    
    -- Marcas de tiempo (Sistema)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El RUT debe ser único para evitar duplicidades de clientes
    UNIQUE KEY `uq_cliente_rut` (`rut`),
    -- Índices para optimizar búsquedas frecuentes por nombre o región
    KEY `idx_cliente_razon` (`razon_social`),
    KEY `idx_cliente_region` (`region`),
    KEY `idx_cliente_estado` (`estado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
