-- =====================================================
-- 📄 Tabla: contactos
-- 📍 Módulo: Clientes / CRM
-- 📝 Descripción: Almacena las personas de contacto individuales 
--    asociadas a los clientes (Empresas). Permite identificar 
--    roles clave en la obra como Riggers, Prevencionistas, etc.
-- =====================================================

CREATE TABLE IF NOT EXISTS `contactos` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Información Personal
    `nombre` varchar(255) NOT NULL,
    `apellido` varchar(255) NOT NULL,
    `fecha_nacimiento` date DEFAULT NULL,
    
    -- Clasificación y Rol en el Proyecto
    `cargo` enum('Administrador de Obra','Jefe de Terreno','Prevencionista de Riesgos','Rigger / Señalero','Encargado de Adquisiciones','Otro') DEFAULT 'Otro',
    
    -- Datos de Comunicación
    `telefono` varchar(255) DEFAULT NULL,
    `email` varchar(255) DEFAULT NULL,
    
    -- Gestión y Notas
    `estado` varchar(255) DEFAULT 'Activo' COMMENT 'Estado del contacto (Activo, Inactivo)',
    `notas_generales` text DEFAULT NULL COMMENT 'Comentarios sobre el contacto o preferencias',
    
    -- Relación con el Cliente (Empresa)
    `clienteId` int(11) NOT NULL COMMENT 'ID de la empresa cliente a la que pertenece',
    
    -- Auditoría (System)
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para búsquedas rápidas por cliente
    KEY `idx_contacto_cliente` (`clienteId`),
    -- Índice para búsquedas por nombre completo
    KEY `idx_contacto_nombre_ape` (`nombre`, `apellido`),
    -- Índice por email para validaciones
    KEY `idx_contacto_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
