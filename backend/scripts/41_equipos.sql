-- =====================================================
-- 📄 Tabla: equipos
-- 📍 Módulo: Equipos / Flota (Core)
-- 📝 Descripción: Tabla maestra que centraliza la "Hoja de Vida" 
--    de cada unidad de la flota. Almacena especificaciones 
--    técnicas, datos financieros, ubicación física y 
--    estado operativo/comercial.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipos` (
    -- 🆔 Identificación Única
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `uuid` varchar(36) NOT NULL COMMENT 'Identificador único universal para integraciones',
    `numero_serie` varchar(50) DEFAULT NULL COMMENT 'S/N del fabricante',
    `id_tecnico` varchar(50) DEFAULT NULL COMMENT 'Código interno asignado por la empresa (ej: GT-01)',
    `nombre` varchar(150) NOT NULL,
    `descripcion` varchar(500) DEFAULT NULL,
    
    -- 🏗️ Clasificación y Estados
    `tipo` enum('GRUA_TORRE','GRUA_MOVIL','PLUMA','EQUIPO_APOYO','OTRO') NOT NULL,
    `estado` enum('OPERATIVA','MANTENCION','FUERA_SERVICIO','BAJA') DEFAULT 'OPERATIVA' COMMENT 'Estado físico del equipo',
    `estado_comercial` enum('DISPONIBLE','RESERVADO','COMPROMETIDO','NO_DISPONIBLE') DEFAULT 'DISPONIBLE' COMMENT 'Estado para el motor de cotizaciones',
    `nivel_trabajo` enum('A1','A2','A3','A4','A5','A6','A7','A8') DEFAULT 'A4' COMMENT 'Clasificación de intensidad de uso',
    
    -- 📏 Especificaciones Técnicas (Capacidades)
    `marca` varchar(100) DEFAULT NULL,
    `modelo` varchar(100) DEFAULT NULL,
    `altura_max` decimal(8,2) DEFAULT NULL COMMENT 'Altura bajo gancho máxima (m)',
    `capacidad_max` decimal(8,2) DEFAULT NULL COMMENT 'Tonelaje máximo de levante (Ton)',
    `amplitud_max` decimal(8,2) DEFAULT NULL COMMENT 'Largo máximo de pluma (m)',
    `momento_nominal` decimal(10,2) DEFAULT NULL COMMENT 'Capacidad de carga en m.t',
    `peso_elevacion_nominal` decimal(10,2) DEFAULT NULL,
    `peso_efectivo_elevacion` decimal(10,2) DEFAULT NULL,
    
    -- ⚡ Requerimientos Operativos
    `alimentacion` varchar(150) DEFAULT NULL COMMENT 'Ej: 380V / 50Hz',
    `tipo_combustible` varchar(50) DEFAULT NULL,
    `potencia_nominal` decimal(10,2) DEFAULT NULL,
    `espacio_montaje` varchar(255) DEFAULT NULL,
    `anio_fabricacion` int(11) DEFAULT NULL,
    `fecha_arranque` date DEFAULT NULL COMMENT 'Fecha de puesta en marcha inicial',
    
    -- 💰 Datos Financieros y Costeo
    `valor_adquisicion` decimal(12,2) DEFAULT 0.00,
    `vida_util_anios` int(11) DEFAULT 10,
    `costo_seguro_anual` decimal(10,2) DEFAULT 0.00,
    `costo_mantenimiento_mensual` decimal(10,2) DEFAULT 0.00,
    `costo_operador_mensual` decimal(10,2) DEFAULT 0.00,
    `centro_costo` varchar(20) DEFAULT NULL,
    
    -- 📍 Ubicación e Infraestructura
    `centro_id` int(11) DEFAULT NULL COMMENT 'ID del Centro Logístico donde reside',
    `almacen_id` int(11) DEFAULT NULL COMMENT 'ID del Almacén específico',
    `equipo_padre_id` int(11) DEFAULT NULL COMMENT 'Para equipos compuestos o sub-unidades',
    
    -- 🖼️ Multimedia
    `foto` varchar(255) DEFAULT NULL COMMENT 'URL a la imagen principal del equipo',
    
    -- 🛠️ Auditoría y Sistema
    `creado_por` int(11) DEFAULT NULL,
    `actualizado_por` int(11) DEFAULT NULL,
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- El UUID y el ID Técnico deben ser únicos
    UNIQUE KEY `uq_equipo_uuid` (`uuid`),
    UNIQUE KEY `uq_equipo_id_tecnico` (`id_tecnico`),
    -- Índices para búsquedas de disponibilidad rápidas
    KEY `idx_equipo_dispo` (`tipo`, `estado_comercial`, `estado`),
    KEY `idx_equipo_ubicacion` (`centro_id`, `almacen_id`),
    -- Índice para filtros de marca/modelo
    KEY `idx_equipo_marca_mod` (`marca`, `modelo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
