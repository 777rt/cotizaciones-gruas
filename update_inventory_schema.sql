
-- 1. Create new tables
CREATE TABLE IF NOT EXISTS `centros` (
  `id` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(4) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_centro_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `almacenes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(4) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `centro_id` int NOT NULL,
  `es_reservado` tinyint NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `FK_almacen_centro` (`centro_id`),
  CONSTRAINT `FK_almacen_centro` FOREIGN KEY (`centro_id`) REFERENCES `centros` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `movimientos_inventario` (
  `id` int NOT NULL AUTO_INCREMENT,
  `anio_fiscal` int NOT NULL,
  `documento_material` varchar(20) NOT NULL,
  `tipoMovimiento` varchar(255) NOT NULL,
  `equipo_id` int NOT NULL,
  `centro_origen_id` int DEFAULT NULL,
  `almacen_origen_id` int DEFAULT NULL,
  `centro_destino_id` int DEFAULT NULL,
  `almacen_destino_id` int DEFAULT NULL,
  `usuario_id` int NOT NULL,
  `referencia_externa` varchar(50) DEFAULT NULL,
  `fecha_contabilizacion` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `IDX_movimientos_equipo` (`equipo_id`),
  KEY `FK_movimientos_centro_origen` (`centro_origen_id`),
  KEY `FK_movimientos_almacen_origen` (`almacen_origen_id`),
  KEY `FK_movimientos_centro_destino` (`centro_destino_id`),
  KEY `FK_movimientos_almacen_destino` (`almacen_destino_id`),
  KEY `FK_movimientos_usuario` (`usuario_id`),
  CONSTRAINT `FK_movimientos_almacen_destino` FOREIGN KEY (`almacen_destino_id`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `FK_movimientos_almacen_origen` FOREIGN KEY (`almacen_origen_id`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `FK_movimientos_centro_destino` FOREIGN KEY (`centro_destino_id`) REFERENCES `centros` (`id`),
  CONSTRAINT `FK_movimientos_centro_origen` FOREIGN KEY (`centro_origen_id`) REFERENCES `centros` (`id`),
  CONSTRAINT `FK_movimientos_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`),
  CONSTRAINT `FK_movimientos_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `catalogos_fallas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tipo` enum('SINTOMA','CAUSA','PARTE','ACTIVIDAD') NOT NULL DEFAULT 'SINTOMA',
  `grupo_codigos` varchar(10) NOT NULL,
  `codigo` varchar(10) NOT NULL,
  `descripcion` varchar(100) NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `clases_tecnicas` (
    `id` int NOT NULL AUTO_INCREMENT,
    `nombre` varchar(100) NOT NULL,
    `tipo_clase_sap` varchar(10) NOT NULL DEFAULT '002',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `caracteristicas` (
    `id` int NOT NULL AUTO_INCREMENT,
    `codigo` varchar(30) NOT NULL,
    `descripcion` varchar(100) NOT NULL,
    `tipoDato` enum('NUMERICO','CARACTER','FECHA') NOT NULL DEFAULT 'CARACTER',
    `unidad_medida` varchar(10) NULL,
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `IDX_caracteristica_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `clase_caracteristicas` (
    `clase_id` int NOT NULL,
    `caracteristica_id` int NOT NULL,
    PRIMARY KEY (`clase_id`, `caracteristica_id`),
    CONSTRAINT `FK_cc_clase` FOREIGN KEY (`clase_id`) REFERENCES `clases_tecnicas` (`id`) ON DELETE CASCADE,
    CONSTRAINT `FK_cc_caracteristica` FOREIGN KEY (`caracteristica_id`) REFERENCES `caracteristicas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `equipo_caracteristica_valores` (
    `id` int NOT NULL AUTO_INCREMENT,
    `equipo_id` int NOT NULL,
    `caracteristica_id` int NOT NULL,
    `valor_numerico` decimal(15,3) NULL,
    `valor_texto` varchar(255) NULL,
    `valor_fecha` date NULL,
    `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `IDX_ecv_unique` (`equipo_id`, `caracteristica_id`),
    CONSTRAINT `FK_ecv_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`) ON DELETE CASCADE,
    CONSTRAINT `FK_ecv_caracteristica` FOREIGN KEY (`caracteristica_id`) REFERENCES `caracteristicas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Update `equipos` table
ALTER TABLE `equipos` ADD COLUMN `uuid` varchar(36) NULL;
ALTER TABLE `equipos` ADD COLUMN `numero_serie` varchar(50) NULL;
ALTER TABLE `equipos` ADD COLUMN `id_tecnico` varchar(50) NULL;
ALTER TABLE `equipos` ADD COLUMN `equipo_padre_id` int NULL;
ALTER TABLE `equipos` ADD COLUMN `centro_id` int NULL;
ALTER TABLE `equipos` ADD COLUMN `almacen_id` int NULL;
ALTER TABLE `equipos` ADD COLUMN `centro_costo` varchar(20) NULL;
ALTER TABLE `equipos` ADD COLUMN `fecha_arranque` date NULL;

-- Populate UUID
UPDATE `equipos` SET `uuid` = UUID() WHERE `uuid` IS NULL;

-- Add indexes and FKs
ALTER TABLE `equipos` ADD UNIQUE KEY `IDX_equipo_uuid` (`uuid`);
ALTER TABLE `equipos` ADD CONSTRAINT `FK_equipo_padre` FOREIGN KEY (`equipo_padre_id`) REFERENCES `equipos` (`id`);
ALTER TABLE `equipos` ADD CONSTRAINT `FK_equipo_centro` FOREIGN KEY (`centro_id`) REFERENCES `centros` (`id`);
ALTER TABLE `equipos` ADD CONSTRAINT `FK_equipo_almacen` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`);

-- 3. Update `equipos_reservas`
ALTER TABLE `equipos_reservas` ADD COLUMN `tipo` enum('BLANDA','DURA') NOT NULL DEFAULT 'BLANDA';
ALTER TABLE `equipos_reservas` ADD COLUMN `fecha_expiracion` datetime NULL;
ALTER TABLE `equipos_reservas` ADD COLUMN `documento_origen_id` int NULL;
ALTER TABLE `equipos_reservas` ADD COLUMN `documento_origen_tipo` varchar(50) NULL;

-- 4. Update `equipos_mantenimiento`
ALTER TABLE `equipos_mantenimiento` ADD COLUMN `catalogo_falla_id` int NULL;
ALTER TABLE `equipos_mantenimiento` ADD CONSTRAINT `FK_em_catalogo` FOREIGN KEY (`catalogo_falla_id`) REFERENCES `catalogos_fallas` (`id`);
