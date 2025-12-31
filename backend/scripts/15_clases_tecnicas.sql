-- =====================================================
-- 📄 Tabla: clases_tecnicas
-- 📍 Módulo: Equipos / Integración SAP
-- 📝 Descripción: Clasificación maestra de los tipos de equipos. 
--    Permite la sincronización de categorías con el sistema SAP 
--    y agrupa las características técnicas comunes.
-- =====================================================

CREATE TABLE IF NOT EXISTS `clases_tecnicas` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Nombre de la clase
    `nombre` varchar(100) NOT NULL COMMENT 'Nombre descriptivo de la clase (ej: GRUA_TORRE, ELEVADOR)',
    
    -- Integración ERP
    `tipo_clase_sap` varchar(10) DEFAULT NULL COMMENT 'Código de enlace con la clase en SAP Z_EQUIPOS',
    
    PRIMARY KEY (`id`),
    -- Índice para búsquedas por nombre
    KEY `idx_clase_tecnica_nombre` (`nombre`),
    -- Índice para integración por código SAP
    KEY `idx_clase_tecnica_sap` (`tipo_clase_sap`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
