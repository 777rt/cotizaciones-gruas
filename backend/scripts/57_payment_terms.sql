-- =====================================================
-- 📄 Tabla: payment_terms
-- 📍 Módulo: Ventas / Finanzas / Condiciones de Pago
-- 📝 Descripción: Define los términos de pago estándar (ej: 30 días, 
--    pago contado, 60 días). Incluye reglas sobre aprobación 
--    especial y penalizaciones por mora.
-- =====================================================

CREATE TABLE IF NOT EXISTS `payment_terms` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificación del Término
    `code` varchar(255) NOT NULL COMMENT 'Código técnico (ej: NET30, CONTADO)',
    `name` varchar(255) NOT NULL COMMENT 'Nombre legible (ej: Pago Neto a 30 días)',
    
    -- Lógica Financiera
    `days` int(11) NOT NULL DEFAULT 0 COMMENT 'Número de días de plazo para el pago',
    `requiresApproval` tinyint(4) DEFAULT 0 COMMENT '1: Requiere autorización de gerencia si se asigna a un cliente',
    `lateFeePercent` decimal(5,2) DEFAULT 0.00 COMMENT 'Porcentaje de interés por mora asociado a este término',
    
    PRIMARY KEY (`id`),
    -- El código de término debe ser único
    UNIQUE KEY `uq_pay_term_code` (`code`),
    -- Índice para búsquedas en formularios por nombre
    KEY `idx_pay_term_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
