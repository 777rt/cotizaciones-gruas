-- =====================================================
-- 📄 Tabla: contacto_cuentas
-- 📍 Módulo: Clientes / Cuentas / CRM
-- 📝 Descripción: Tabla asociativa (Many-to-Many) que vincula 
--    contactos individuales con cuentas o proyectos específicos.
--    Permite que un contacto esté relacionado con múltiples 
--    obras y viceversa.
-- =====================================================

CREATE TABLE IF NOT EXISTS `contacto_cuentas` (
    -- Claves foráneas que forman una clave primaria compuesta
    `contacto_id` int(11) NOT NULL COMMENT 'ID del Contacto de la empresa',
    `cuenta_id` int(11) NOT NULL COMMENT 'ID de la Cuenta o Proyecto',
    
    PRIMARY KEY (`contacto_id`, `cuenta_id`),
    
    -- Índices para optimizar los JOINS de ambas direcciones
    KEY `idx_cont_cuentas_cuenta` (`cuenta_id`),
    KEY `idx_cont_cuentas_contacto` (`contacto_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
