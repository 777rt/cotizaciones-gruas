-- =====================================================
-- 📄 Tabla: typeorm_metadata
-- 📍 Módulo: Infraestructura / ORM (TypeORM)
-- 📝 Descripción: Tabla técnica utilizada por TypeORM para 
--    gestionar metadatos sobre la estructura de la base 
--    de datos, vistas y otros objetos que no se mapean 
--    directamente a entidades estándar.
-- =====================================================

CREATE TABLE IF NOT EXISTS `typeorm_metadata` (
    `type` varchar(255) NOT NULL,
    `database` varchar(255) DEFAULT NULL,
    `schema` varchar(255) DEFAULT NULL,
    `table` varchar(255) DEFAULT NULL,
    `name` varchar(255) DEFAULT NULL,
    `value` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
