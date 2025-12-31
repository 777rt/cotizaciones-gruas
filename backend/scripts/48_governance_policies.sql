-- =====================================================
-- 📄 Tabla: governance_policies
-- 📍 Módulo: Seguridad / Gobierno / Compliance
-- 📝 Descripción: Define las reglas de gobernanza del sistema, 
--    especificando qué acciones críticas requieren aprobación 
--    jerárquica y si deben ser auditadas detalladamente.
-- =====================================================

CREATE TABLE IF NOT EXISTS `governance_policies` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Definición de la Acción
    `actionName` varchar(255) NOT NULL COMMENT 'Nombre técnico de la acción protegida (ej: cotizacion.aprobar, usuario.eliminar)',
    
    -- Control de Aprobación
    `requiresApproval` tinyint(4) DEFAULT 0 COMMENT '1: Requiere flujo de aprobación, 0: Ejecución directa',
    `approverRole` varchar(255) DEFAULT NULL COMMENT 'Rol mínimo requerido para otorgar la aprobación (ej: ADMIN, GERENTE)',
    
    -- Control de Auditoría
    `auditEnabled` tinyint(4) DEFAULT 1 COMMENT '1: Registra cada intento en los logs de auditoría',
    
    -- Auditoría (System)
    `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El nombre de la acción debe ser único para evitar conflictos de reglas
    UNIQUE KEY `uq_gov_action` (`actionName`),
    -- Índice para búsquedas rápidas por rol aprobador
    KEY `idx_gov_role` (`approverRole`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
