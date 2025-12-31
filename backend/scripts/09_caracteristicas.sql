-- =====================================================
-- 📄 Tabla: caracteristicas
-- 📍 Módulo: Equipos / Configuraciones Técnicas
-- 📝 Descripción: Define los atributos técnicos que pueden 
--    tener los equipos (ej: Capacidad de carga, Altura máxima, 
--    Año de fabricación). Funciona como un catálogo de propiedades.
-- =====================================================

CREATE TABLE IF NOT EXISTS `caracteristicas` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Identificadores lógicos
    `codigo` varchar(30) NOT NULL COMMENT 'Código único para referencia técnica (ej: CAP_MAX, ALT_PUMA)',
    `descripcion` varchar(100) NOT NULL COMMENT 'Nombre legible (ej: Capacidad Máxima de Carga)',
    
    -- Definicion de Datos
    `tipoDato` enum('NUMERICO','CARACTER','FECHA') NOT NULL DEFAULT 'CARACTER' COMMENT 'Define cómo se debe validar e interpretar el valor',
    `unidad_medida` varchar(10) DEFAULT NULL COMMENT 'Sufijo de medida (ej: Ton, Mt, Kg)',
    
    -- Auditoría
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El código debe ser único para evitar ambigüedades en la lógica de negocio
    UNIQUE KEY `uq_caracteristica_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
