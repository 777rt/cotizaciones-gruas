-- =====================================================
-- 📄 Tabla: equipos_configuraciones
-- 📍 Módulo: Equipos / Configuraciones Técnicas Avanzadas
-- 📝 Descripción: Almacena las configuraciones estructurales 
--    específicas de las grúas (pluma, contrapluma, bases). 
--    Es vital para el cálculo de izajes y montaje.
-- =====================================================

CREATE TABLE IF NOT EXISTS `equipos_configuraciones` (
    -- Identificador único auto-incremental
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Relación con el Equipo Base
    `equipo_id` int(11) NOT NULL COMMENT 'ID del equipo al que aplica esta configuración',
    
    -- 🏗️ Configuración de la Pluma (Jib)
    `tipo_pluma` varchar(100) DEFAULT NULL COMMENT 'Ej: Modulable, Telescópica, Abatible',
    `largo_pluma` decimal(10,2) DEFAULT NULL COMMENT 'Longitud total en metros',
    `angulo_min` decimal(5,2) DEFAULT NULL COMMENT 'Ángulo de trabajo mínimo',
    `angulo_max` decimal(5,2) DEFAULT NULL COMMENT 'Ángulo de trabajo máximo',
    `peso_pluma` decimal(10,2) DEFAULT NULL COMMENT 'Peso propio de la estructura de pluma',
    `capacidad_punta` decimal(10,2) DEFAULT NULL COMMENT 'Capacidad de carga en el extremo máximo (Ton)',
    
    -- 🏗️ Configuración de la Contrapluma (Counter-Jib)
    `contrapluma_largo` decimal(10,2) DEFAULT NULL,
    `contrapluma_peso` decimal(10,2) DEFAULT NULL,
    `capacidad_max_contrapesos` decimal(10,2) DEFAULT NULL COMMENT 'Límite de bloques de contrapeso permitidos',
    `contrapeso` decimal(10,2) DEFAULT NULL COMMENT 'Contrapeso actual configurado',
    
    -- 🏗️ Estructura y Base
    `altura_total` decimal(10,2) DEFAULT NULL COMMENT 'Altura máxima alcanzable en esta configuración',
    `base` varchar(100) DEFAULT NULL COMMENT 'Tipo de base (ej: Chasis, Empotrada, Pies de apoyo)',
    
    -- 📝 Detalles de Composición (Snapshots / Detalles)
    `resumen` text DEFAULT NULL COMMENT 'Descripción breve de la configuración',
    `secciones_torre` longtext DEFAULT NULL COMMENT 'JSON o listado de tramos de torre que componen la altura',
    `tramos_pluma` longtext DEFAULT NULL COMMENT 'JSON o listado de tramos de pluma utilizados',
    
    -- 🛠️ Auditoría y Sistema
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índice para obtener rápidamente la configuración de un equipo
    KEY `idx_config_equipo` (`equipo_id`),
    -- Índice para filtrado por tipo de pluma o base
    KEY `idx_config_tipo_base` (`tipo_pluma`, `base`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
