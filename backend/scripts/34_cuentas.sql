-- =====================================================
-- 📄 Tabla: cuentas
-- 📍 Módulo: Clientes / Proyectos / Gestión de Obras
-- 📝 Descripción: Almacena la información de los proyectos u obras 
--    específicas de un cliente. Incluye requerimientos técnicos 
--    del terreno (viento, resistencia, potencia) y geolocalización.
-- =====================================================

CREATE TABLE IF NOT EXISTS `cuentas` (
    -- 🆔 Identificación Básica
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `cliente_id` int(11) NOT NULL COMMENT 'Relación con la empresa dueña del proyecto',
    `nombre_proyecto` varchar(200) NOT NULL COMMENT 'Nombre descriptivo de la obra (ej: Edificio Plaza III)',
    
    -- 📍 Ubicación y Logística
    `direccion_obra` varchar(255) DEFAULT NULL,
    `latitud` decimal(10,6) DEFAULT NULL,
    `longitud` decimal(10,6) DEFAULT NULL,
    
    -- 🚦 Gestión Comercial
    `estado_comercial` enum('en_cotizacion','activo','finalizado','en_mora') DEFAULT 'en_cotizacion',
    `ejecutivo_id` int(11) DEFAULT NULL COMMENT 'Ejecutivo comercial asignado a esta cuenta',
    
    -- 👤 Contactos Clave en Obra
    `contacto_admin_nombre` varchar(150) DEFAULT NULL,
    `contacto_admin_telefono` varchar(50) DEFAULT NULL,
    `contacto_jefe_nombre` varchar(150) DEFAULT NULL,
    `contacto_jefe_telefono` varchar(50) DEFAULT NULL,
    
    -- 🏗️ Especificaciones Técnicas del Terreno
    `resistencia_terreno` decimal(10,2) DEFAULT NULL COMMENT 'Capacidad de soporte del suelo',
    `potencia_electrica` decimal(10,2) DEFAULT NULL COMMENT 'Potencia disponible en obra para la grúa',
    `velocidad_viento` varchar(50) DEFAULT NULL COMMENT 'Condiciones climáticas de la zona',
    `obstaculos` text DEFAULT NULL COMMENT 'Descripción de cables, edificios colindantes, etc.',
    
    -- 🏗️ Requerimientos Técnicos del Equipo para esta Obra
    `altura_gancho` decimal(10,2) DEFAULT NULL,
    `longitud_pluma` decimal(10,2) DEFAULT NULL,
    `carga_punta` decimal(10,2) DEFAULT NULL,
    `carga_maxima` decimal(10,2) DEFAULT NULL,
    
    -- 📎 Documentación Técnica Adjunta
    `cert_mecanica_suelos` varchar(255) DEFAULT NULL COMMENT 'URL o ruta al certificado de mecánica de suelos',
    `plano_emplazamiento` varchar(255) DEFAULT NULL COMMENT 'URL o ruta al plano de ubicación de la grúa',
    
    -- 🛠️ Auditoría y Sistema
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para listar proyectos por cliente
    KEY `idx_cuenta_cliente` (`cliente_id`),
    -- Índice para el ejecutivo comercial
    KEY `idx_cuenta_ejecutivo` (`ejecutivo_id`),
    -- Índice para filtros de estado comercial
    KEY `idx_cuenta_estado` (`estado_comercial`),
    -- Índice para búsqueda por nombre de proyecto
    KEY `idx_cuenta_nombre` (`nombre_proyecto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
