CREATE TABLE IF NOT EXISTS `equipos_configuraciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `tipo_pluma` varchar(100) NOT NULL,
  `altura_total` decimal(10,2) NOT NULL,
  `base` varchar(100) NOT NULL,
  `contrapeso` decimal(10,2) NOT NULL,
  `secciones_torre` json DEFAULT NULL,
  `resumen` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_equipo_configuracion` (`equipo_id`),
  CONSTRAINT `FK_equipo_configuracion_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
