-- =====================================================
-- 📄 Tabla: proyectos
-- 📍 Módulo: Ventas / Operaciones / Gestión de Proyectos
-- 📝 Descripción: Centraliza la información de las obras o proyectos 
--    que requieren servicios de grúa. Permite el seguimiento 
--    completo desde la cotización hasta la finalización real del servicio.
-- =====================================================

CREATE TABLE IF NOT EXISTS `proyectos` (
    -- 🆔 Identificación Básica
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `codigo` varchar(50) NOT NULL COMMENT 'Código único del proyecto (ej: PROY-2025-001)',
    `nombre` varchar(200) NOT NULL,
    `descripcion` text DEFAULT NULL,
    
    -- 👥 Relaciones y Responsables
    `cliente_id` int(10) unsigned NOT NULL COMMENT 'ID del cliente dueño de la obra',
    `responsable_cliente` varchar(200) DEFAULT NULL COMMENT 'Nombre del contacto principal del cliente para esta obra',
    `responsable_interno` int(11) DEFAULT NULL COMMENT 'ID del usuario interno encargado del proyecto',
    
    -- 📍 Ubicación Geográfica
    `direccion` text DEFAULT NULL,
    `comuna` varchar(100) DEFAULT NULL,
    `ciudad` varchar(100) DEFAULT NULL,
    `region` varchar(100) DEFAULT NULL,
    `coordenadas_gps` varchar(100) DEFAULT NULL COMMENT 'Lat, Lng en formato string para visualización en mapa',
    
    -- 📅 Cronograma
    `fecha_inicio` date DEFAULT NULL,
    `fecha_fin_estimada` date DEFAULT NULL,
    `fecha_fin_real` date DEFAULT NULL,
    
    -- 🚦 Estado y Prioridad
    `estado` enum('cotizado','abierta','en_ejecucion','suspendida','finalizada','cancelada') DEFAULT 'cotizado',
    `prioridad` enum('baja','media','alta','urgente') DEFAULT 'media',
    
    -- 💰 Control Presupuestario
    `presupuesto_estimado` decimal(12,2) DEFAULT 0.00,
    `presupuesto_aprobado` decimal(12,2) DEFAULT 0.00,
    
    -- 📋 Otros
    `notas` text DEFAULT NULL,
    
    -- 🛠️ Auditoría y Sistema
    `creado_por` int(11) DEFAULT NULL,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` timestamp NULL DEFAULT NULL,
    
    PRIMARY KEY (`id`),
    -- El código de proyecto debe ser único
    UNIQUE KEY `uq_proyecto_codigo` (`codigo`),
    -- Índice para listar proyectos por cliente
    KEY `idx_proy_cliente` (`cliente_id`),
    -- Índice para filtros de estado y prioridad
    KEY `idx_proy_estado_prior` (`estado`, `prioridad`),
    -- Índice para búsquedas administrativas por responsable interno
    KEY `idx_proy_responsable` (`responsable_interno`),
    -- Índice para análisis cronológico
    KEY `idx_proy_fechas` (`fecha_inicio`, `fecha_fin_estimada`),
    -- Índice para auditoría de creación
    KEY `idx_proy_creador` (`creado_por`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
