-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: cotizaciones_gruas
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) DEFAULT NULL,
  `tipo_accion` enum('login','logout','crear','actualizar','eliminar','leer','cambio_rol','cambio_estado','reset_password','cambio_perfil','acceso_denegado','error') NOT NULL DEFAULT 'leer',
  `accion` varchar(255) NOT NULL,
  `modulo` enum('usuarios','clientes','equipos','cotizaciones','proyectos','notificaciones','autenticacion','sistema') DEFAULT NULL,
  `detalles` text DEFAULT NULL,
  `recurso_id` int(11) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `exitoso` tinyint(4) NOT NULL DEFAULT 1,
  `mensaje_error` text DEFAULT NULL,
  `fecha` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `recurso_tipo` varchar(255) DEFAULT NULL,
  `ip_address` varchar(255) DEFAULT NULL,
  `datos_anteriores` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`datos_anteriores`)),
  `datos_nuevos` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`datos_nuevos`)),
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  PRIMARY KEY (`id`),
  KEY `IDX_44ff83cf3727a5c0dd4db31a04` (`tipo_accion`,`fecha`),
  KEY `IDX_53e88ae7a14795056b84e51cab` (`modulo`,`fecha`),
  KEY `IDX_a0261f3d04cb7f336f29b1307c` (`usuario_id`,`fecha`),
  CONSTRAINT `FK_b46ad7a89d8d3f5d25abca2dcbd` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,NULL,'leer','CREAR_USUARIO',NULL,'Creó usuario: usercontabilidad',NULL,NULL,1,NULL,'2025-12-11 10:41:06.000000',NULL,NULL,NULL,NULL,NULL),(2,NULL,'leer','CREAR_USUARIO',NULL,'Creó usuario: userterreno',NULL,NULL,1,NULL,'2025-12-11 10:51:11.000000',NULL,NULL,NULL,NULL,NULL),(3,NULL,'leer','ACTUALIZAR_USUARIO',NULL,'Actualizó usuario ID: 1',NULL,NULL,1,NULL,'2025-12-11 10:58:53.000000',NULL,NULL,NULL,NULL,NULL),(4,NULL,'leer','CREAR_USUARIO',NULL,'Creó usuario: renatoadmin',NULL,NULL,1,NULL,'2025-12-11 12:10:13.000000',NULL,NULL,NULL,NULL,NULL),(5,NULL,'leer','INACTIVAR_USUARIO',NULL,'Inactivó usuario ID: 9',NULL,NULL,1,NULL,'2025-12-11 12:50:14.000000',NULL,NULL,NULL,NULL,NULL),(6,NULL,'leer','ELIMINAR_USUARIO',NULL,'Eliminó permanentemente usuario: renatoadmin (ID: 9)',NULL,NULL,1,NULL,'2025-12-11 12:54:02.000000',NULL,NULL,NULL,NULL,NULL),(7,NULL,'leer','CREAR_USUARIO',NULL,'Creó usuario: RenatoAdmin',NULL,NULL,1,NULL,'2025-12-11 12:54:55.000000',NULL,NULL,NULL,NULL,NULL),(8,NULL,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-11 14:58:45.000000',NULL,NULL,NULL,NULL,NULL),(9,NULL,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-11 15:50:47.000000',NULL,NULL,NULL,NULL,NULL),(10,NULL,'acceso_denegado','Intento de login fallido: admin@example.com','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-11 15:57:51.000000',NULL,NULL,NULL,NULL,NULL),(11,NULL,'acceso_denegado','Intento de login fallido: superadmin@gye.cl','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-12 13:09:20.000000',NULL,NULL,NULL,NULL,NULL),(12,NULL,'acceso_denegado','Intento de login fallido: superadmin@gye.cl','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-12 13:09:27.000000',NULL,NULL,NULL,NULL,NULL),(13,NULL,'acceso_denegado','Intento de login fallido: superadmin@gye.cl','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-12 14:39:15.000000',NULL,NULL,NULL,NULL,NULL),(14,NULL,'acceso_denegado','Intento de login fallido: superadmin@gye.cl','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-12 14:39:30.000000',NULL,NULL,NULL,NULL,NULL),(15,NULL,'acceso_denegado','Intento de login fallido: formferia@gmail.com','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-12 14:40:02.000000',NULL,NULL,NULL,NULL,NULL),(16,NULL,'acceso_denegado','Intento de login fallido: superadmin@gye.cl','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-12 14:52:42.000000',NULL,NULL,NULL,NULL,NULL),(17,NULL,'acceso_denegado','Intento de login fallido: superadmin@gye.cl','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-12 14:55:37.000000',NULL,NULL,NULL,NULL,NULL),(18,1,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-12 14:57:10.000000',NULL,NULL,NULL,NULL,NULL),(19,1,'eliminar','Eliminación de usuario','usuarios','Eliminó permanentemente usuario: super_admin (ID: 3)',3,NULL,1,NULL,'2025-12-12 14:58:38.000000',NULL,NULL,NULL,NULL,NULL),(20,1,'crear','Creación de usuario','usuarios','Creó usuario: superadmin',11,NULL,1,NULL,'2025-12-12 14:59:22.000000',NULL,NULL,NULL,NULL,NULL),(21,11,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-12 14:59:35.000000',NULL,NULL,NULL,NULL,NULL),(22,11,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-12 15:18:28.000000',NULL,NULL,NULL,NULL,NULL),(23,11,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-15 07:32:09.000000',NULL,NULL,NULL,NULL,NULL),(24,11,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-15 07:33:11.000000',NULL,NULL,NULL,NULL,NULL),(25,11,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-15 12:17:14.000000',NULL,NULL,NULL,NULL,NULL),(26,NULL,'acceso_denegado','Intento de login fallido: test@example.com','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-15 12:41:45.000000',NULL,NULL,NULL,NULL,NULL),(27,NULL,'acceso_denegado','Intento de login fallido: test@example.com','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-15 12:42:08.000000',NULL,NULL,NULL,NULL,NULL),(28,NULL,'acceso_denegado','Intento de login fallido: test@example.com','autenticacion',NULL,NULL,NULL,0,'Usuario no encontrado','2025-12-15 12:42:15.000000',NULL,NULL,NULL,NULL,NULL),(29,1,'login','Inicio de sesión','autenticacion',NULL,NULL,NULL,1,NULL,'2025-12-15 12:43:13.000000',NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `alert_configs`
--

DROP TABLE IF EXISTS `alert_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `alert_configs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `email_enabled` tinyint(4) NOT NULL DEFAULT 1,
  `sms_enabled` tinyint(4) NOT NULL DEFAULT 0,
  `in_app_enabled` tinyint(4) NOT NULL DEFAULT 1,
  `trigger_source` varchar(255) NOT NULL,
  `frequency` varchar(255) NOT NULL DEFAULT 'daily',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alert_configs`
--

LOCK TABLES `alert_configs` WRITE;
/*!40000 ALTER TABLE `alert_configs` DISABLE KEYS */;
INSERT INTO `alert_configs` VALUES (3,0,1,1,1,'','daily'),(4,0,1,1,1,'','daily'),(5,0,1,1,1,'','daily'),(6,0,1,1,1,'','daily'),(7,0,1,1,1,'','daily'),(13,1,1,0,1,'','daily'),(14,2,1,0,1,'','daily'),(15,10,1,0,1,'','daily'),(16,10,1,0,1,'','daily'),(17,10,1,0,1,'','daily'),(18,10,1,0,1,'','daily'),(19,10,1,0,1,'','daily');
/*!40000 ALTER TABLE `alert_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assets`
--

DROP TABLE IF EXISTS `assets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `assets` (
  `id` varchar(36) NOT NULL,
  `filename` varchar(255) NOT NULL,
  `type` varchar(255) NOT NULL,
  `size` int(11) NOT NULL,
  `url` varchar(255) NOT NULL,
  `folder` varchar(255) NOT NULL DEFAULT 'root',
  `dimensions` varchar(255) DEFAULT NULL,
  `tags` text DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assets`
--

LOCK TABLES `assets` WRITE;
/*!40000 ALTER TABLE `assets` DISABLE KEYS */;
/*!40000 ALTER TABLE `assets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `backups`
--

DROP TABLE IF EXISTS `backups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `backups` (
  `id` varchar(36) NOT NULL,
  `filename` varchar(255) NOT NULL,
  `filepath` varchar(500) DEFAULT NULL,
  `size` bigint(20) NOT NULL DEFAULT 0,
  `status` enum('pending','in_progress','completed','failed') NOT NULL DEFAULT 'pending',
  `type` enum('manual','automatic','scheduled') NOT NULL DEFAULT 'manual',
  `description` text DEFAULT NULL,
  `errorMessage` text DEFAULT NULL,
  `duration` int(11) DEFAULT NULL,
  `createdBy` varchar(100) DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `completedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_backup_status` (`status`),
  KEY `idx_backup_created` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `backups`
--

LOCK TABLES `backups` WRITE;
/*!40000 ALTER TABLE `backups` DISABLE KEYS */;
INSERT INTO `backups` VALUES ('4219a386-5d2f-4fdf-8e71-d3911660b93f','backup_1765896240859.sql','C:\\Users\\usuario3\\Desktop\\cotizaciones-gruas\\backend\\backups\\backup_1765896240859.sql',108473,'completed','manual','manual backup created at 2025-12-16T14:44:00.859Z',NULL,1,'system','2025-12-16 11:44:00.874336','2025-12-16 11:44:02'),('93e6c89a-67cc-428d-b71c-fd71f8f089ed','backup_1765906096611.sql',NULL,0,'in_progress','manual','manual backup created at 2025-12-16T17:28:16.611Z',NULL,NULL,'system','2025-12-16 14:28:16.624711',NULL),('944e9ee7-fc50-41ab-b559-f2c213fa38f5','backup_1765896043934.sql',NULL,0,'failed','manual','manual backup created at 2025-12-16T14:40:43.934Z','Command failed: mysqldump -h localhost -P 3306 -u root  cotizaciones_gruas > \"C:\\Users\\usuario3\\Desktop\\cotizaciones-gruas\\backend\\backups\\backup_1765896043934.sql\"\n\"mysqldump\" no se reconoce como un comando interno o externo,\r\nprograma o archivo por lotes ejecutable.\r\n',NULL,'system','2025-12-16 11:40:43.948120',NULL),('f02547b6-bdac-4b8b-8f8e-8375878f6a85','backup_1765904663885.sql','C:\\Users\\usuario3\\Desktop\\cotizaciones-gruas\\backend\\backups\\backup_1765904663885.sql',109809,'completed','manual','manual backup created at 2025-12-16T17:04:23.885Z',NULL,1,'system','2025-12-16 14:04:23.924236','2025-12-16 14:04:25');
/*!40000 ALTER TABLE `backups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `clientes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `rut` varchar(12) NOT NULL,
  `nombre_fantasia` varchar(150) NOT NULL,
  `razon_social` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `comuna` varchar(100) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `region` varchar(100) DEFAULT NULL,
  `contacto_email` varchar(150) DEFAULT NULL,
  `contacto_telefono` varchar(20) DEFAULT NULL,
  `estado` enum('activo','inactivo','bloqueado') NOT NULL DEFAULT 'activo',
  `creado_por` int(11) DEFAULT NULL,
  `actualizado_por` int(11) DEFAULT NULL,
  `giro` varchar(100) DEFAULT NULL,
  `direccion` varchar(200) DEFAULT NULL,
  `contacto_nombre` varchar(100) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_10981f92145fe5e0e5e799799c` (`rut`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
INSERT INTO `clientes` VALUES (4,'22687154-3','Constructora ABC','Constructora ABC SPA','contacto@abc.cl','+569 87870034','Providencia','Santiago','Región Metropolitana','juan@abc.cl','+56989890022','activo',NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:34.558883','2025-12-16 11:00:49.387783');
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes_listas_precios`
--

DROP TABLE IF EXISTS `clientes_listas_precios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `clientes_listas_precios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` int(10) unsigned NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `tipo_ajuste` enum('porcentaje','monto_fijo','precio_especial') NOT NULL,
  `aplica_a` enum('todos','categoria','equipo_especifico') NOT NULL DEFAULT 'todos',
  `categoria_equipo` varchar(50) DEFAULT NULL,
  `descuento_porcentaje` decimal(5,2) DEFAULT NULL CHECK (`descuento_porcentaje` >= 0 and `descuento_porcentaje` <= 100),
  `descuento_monto` decimal(12,2) DEFAULT NULL,
  `prioridad` int(11) NOT NULL DEFAULT 1,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `creado_por` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_lista_creador` (`creado_por`),
  KEY `idx_cliente` (`cliente_id`),
  KEY `idx_activo` (`activo`),
  KEY `idx_vigencia` (`fecha_inicio`,`fecha_fin`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes_listas_precios`
--

LOCK TABLES `clientes_listas_precios` WRITE;
/*!40000 ALTER TABLE `clientes_listas_precios` DISABLE KEYS */;
/*!40000 ALTER TABLE `clientes_listas_precios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes_precios_especificos`
--

DROP TABLE IF EXISTS `clientes_precios_especificos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `clientes_precios_especificos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `lista_precios_id` int(11) NOT NULL,
  `equipo_id` int(11) NOT NULL,
  `tipo_tarifa` enum('venta','renta_dia','renta_semana','renta_mes') NOT NULL,
  `precio_especial` decimal(12,2) NOT NULL CHECK (`precio_especial` > 0),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lista_equipo_tarifa` (`lista_precios_id`,`equipo_id`,`tipo_tarifa`),
  KEY `idx_lista` (`lista_precios_id`),
  KEY `idx_equipo` (`equipo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes_precios_especificos`
--

LOCK TABLES `clientes_precios_especificos` WRITE;
/*!40000 ALTER TABLE `clientes_precios_especificos` DISABLE KEYS */;
/*!40000 ALTER TABLE `clientes_precios_especificos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cms_pages`
--

DROP TABLE IF EXISTS `cms_pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cms_pages` (
  `id` varchar(36) NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `content` text DEFAULT NULL,
  `layout` varchar(255) NOT NULL DEFAULT 'standard',
  `language` varchar(255) NOT NULL DEFAULT 'es',
  `status` varchar(255) NOT NULL DEFAULT 'draft',
  `createdAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_164bf011d905e86e677bc86a1e` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cms_pages`
--

LOCK TABLES `cms_pages` WRITE;
/*!40000 ALTER TABLE `cms_pages` DISABLE KEYS */;
/*!40000 ALTER TABLE `cms_pages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contratos`
--

DROP TABLE IF EXISTS `contratos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `contratos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(255) NOT NULL,
  `cotizacion_origen_id` int(11) NOT NULL,
  `datos_cliente` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`datos_cliente`)),
  `datos_proveedor` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`datos_proveedor`)),
  `fecha_inicio` date NOT NULL,
  `fecha_termino` date DEFAULT NULL,
  `duracion_minima_dias` int(11) NOT NULL DEFAULT 30,
  `monto_mensual_neto` decimal(12,2) NOT NULL,
  `moneda` varchar(10) NOT NULL DEFAULT 'CLP',
  `firmado_cliente` tinyint(4) NOT NULL DEFAULT 0,
  `fecha_firma_cliente` datetime DEFAULT NULL,
  `firmado_proveedor` tinyint(4) NOT NULL DEFAULT 0,
  `estado` varchar(50) NOT NULL DEFAULT 'borrador',
  `observaciones` text DEFAULT NULL,
  `clausulas_legales` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `creado_por_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_ad67ad19951781f13b8eb9f536` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contratos`
--

LOCK TABLES `contratos` WRITE;
/*!40000 ALTER TABLE `contratos` DISABLE KEYS */;
/*!40000 ALTER TABLE `contratos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cost_definitions`
--

DROP TABLE IF EXISTS `cost_definitions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cost_definitions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `type` enum('FIXED','VARIABLE') NOT NULL DEFAULT 'FIXED',
  `value` decimal(10,2) NOT NULL,
  `unit` varchar(255) NOT NULL,
  `methodology` enum('DIRECT','STANDARD','ABC') NOT NULL DEFAULT 'STANDARD',
  `description` varchar(255) DEFAULT NULL,
  `updatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cost_definitions`
--

LOCK TABLES `cost_definitions` WRITE;
/*!40000 ALTER TABLE `cost_definitions` DISABLE KEYS */;
/*!40000 ALTER TABLE `cost_definitions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizacion_archivos`
--

DROP TABLE IF EXISTS `cotizacion_archivos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cotizacion_archivos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `nombre_original` varchar(255) NOT NULL,
  `nombre_archivo` varchar(255) NOT NULL,
  `mimetype` varchar(100) DEFAULT NULL,
  `tamano` int(11) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `created_by` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizacion_archivos`
--

LOCK TABLES `cotizacion_archivos` WRITE;
/*!40000 ALTER TABLE `cotizacion_archivos` DISABLE KEYS */;
INSERT INTO `cotizacion_archivos` VALUES (1,17,'MODELO ACTA DE ENTREGA T.I COLOMBIA (1).pdf','49c90f6b3dcb2cba26c6e7041e613365','application/pdf',834672,'2025-12-15 16:56:13.132253',11);
/*!40000 ALTER TABLE `cotizacion_archivos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizacion_comentarios`
--

DROP TABLE IF EXISTS `cotizacion_comentarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cotizacion_comentarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `comentario` text NOT NULL,
  `es_interno` tinyint(4) NOT NULL DEFAULT 0,
  `es_importante` tinyint(4) NOT NULL DEFAULT 0,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `usuario_id` int(11) NOT NULL,
  `comentario_padre_id` int(11) DEFAULT NULL,
  `tipo` enum('general','revision','aprobacion','rechazo','interno','cliente') NOT NULL DEFAULT 'general',
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_a1ec80bda9b4f2082a5991d060` (`usuario_id`),
  KEY `IDX_a211631f0960b1d988060c8985` (`cotizacion_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizacion_comentarios`
--

LOCK TABLES `cotizacion_comentarios` WRITE;
/*!40000 ALTER TABLE `cotizacion_comentarios` DISABLE KEYS */;
/*!40000 ALTER TABLE `cotizacion_comentarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizacion_documentos`
--

DROP TABLE IF EXISTS `cotizacion_documentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cotizacion_documentos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `nombre_original` varchar(255) NOT NULL,
  `nombre_almacenado` varchar(255) NOT NULL,
  `extension` varchar(10) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `tamanio_bytes` bigint(20) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `es_publico` tinyint(4) NOT NULL DEFAULT 0,
  `requiere_autenticacion` tinyint(4) NOT NULL DEFAULT 1,
  `es_generado` tinyint(4) NOT NULL DEFAULT 0,
  `documento_generado_id` int(11) DEFAULT NULL,
  `subido_por_id` int(11) NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `ruta_almacenamiento` varchar(500) NOT NULL,
  `url_publica` varchar(500) DEFAULT NULL,
  `tipo_documento` varchar(100) NOT NULL,
  `fecha_subida` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_03c7a3868e4162743815c88071` (`cotizacion_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizacion_documentos`
--

LOCK TABLES `cotizacion_documentos` WRITE;
/*!40000 ALTER TABLE `cotizacion_documentos` DISABLE KEYS */;
/*!40000 ALTER TABLE `cotizacion_documentos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizacion_historial`
--

DROP TABLE IF EXISTS `cotizacion_historial`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cotizacion_historial` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `estado_anterior` varchar(50) DEFAULT NULL,
  `estado_nuevo` varchar(50) DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `usuario_id` int(11) NOT NULL,
  `cambios` text DEFAULT NULL,
  `accion` varchar(100) NOT NULL,
  `fecha` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_114415ee3c2ccef3eea1e5fec5` (`fecha`),
  KEY `IDX_daa501f4d6d60cfda7cdc7ebcd` (`cotizacion_id`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizacion_historial`
--

LOCK TABLES `cotizacion_historial` WRITE;
/*!40000 ALTER TABLE `cotizacion_historial` DISABLE KEYS */;
INSERT INTO `cotizacion_historial` VALUES (1,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(2,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(3,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(4,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(5,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(6,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(7,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(8,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(9,0,NULL,'draft','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(10,0,'','','Cotización modificada',0,NULL,'','2025-12-16 10:44:35.282987'),(11,0,'',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(12,0,NULL,'draft','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(13,0,'','','Cotización modificada',0,NULL,'','2025-12-16 10:44:35.282987'),(14,0,'',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(15,0,NULL,'draft','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(16,0,'','','Cotización modificada',0,NULL,'','2025-12-16 10:44:35.282987'),(17,0,'',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(18,0,NULL,'draft','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(19,0,'','','Cotización modificada',0,NULL,'','2025-12-16 10:44:35.282987'),(20,0,'',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(21,0,NULL,'draft','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(22,0,'','','Cotización modificada',0,NULL,'','2025-12-16 10:44:35.282987'),(23,0,'',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(24,0,NULL,'draft','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(25,0,'','','Cotización modificada',0,NULL,'','2025-12-16 10:44:35.282987'),(26,0,'',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(27,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(28,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(29,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(30,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(31,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(32,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(33,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(34,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(35,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(36,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(37,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(38,0,'borrador',NULL,'Cotización eliminada',0,NULL,'','2025-12-16 10:44:35.282987'),(39,0,NULL,'borrador','Cotización creada',0,NULL,'','2025-12-16 10:44:35.282987'),(40,0,NULL,NULL,'Archivo adjunto subido: MODELO ACTA DE ENTREGA T.I COLOMBIA (1).pdf',0,NULL,'','2025-12-16 10:44:35.282987');
/*!40000 ALTER TABLE `cotizacion_historial` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizacion_items`
--

DROP TABLE IF EXISTS `cotizacion_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cotizacion_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `orden` int(11) NOT NULL DEFAULT 1,
  `tipo` enum('equipo','servicio','producto','mano_obra','otro') NOT NULL,
  `equipo_id` int(11) DEFAULT NULL,
  `descripcion` text NOT NULL,
  `especificaciones` text DEFAULT NULL,
  `unidad` varchar(50) NOT NULL,
  `cantidad` decimal(10,2) NOT NULL,
  `precio_unitario` decimal(12,2) NOT NULL,
  `descuento` decimal(5,2) NOT NULL DEFAULT 0.00,
  `subtotal` decimal(12,2) NOT NULL,
  `tipo_tarifa` enum('venta','renta_dia','renta_semana','renta_mes','servicio','otro') DEFAULT NULL,
  `precio_base_original` decimal(12,2) DEFAULT NULL,
  `precio_lista_cliente` decimal(12,2) DEFAULT NULL,
  `precio_minimo` decimal(12,2) DEFAULT NULL,
  `motivo_ajuste` varchar(255) DEFAULT NULL,
  `margen_utilidad` decimal(5,2) DEFAULT NULL,
  `precio_bloqueado` tinyint(4) NOT NULL DEFAULT 0,
  `fecha_bloqueo` timestamp NULL DEFAULT NULL,
  `es_mensual` tinyint(4) NOT NULL DEFAULT 0,
  `detalle_rentabilidad` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_b8f498b05fee1b02fb37cb6c9c` (`equipo_id`),
  KEY `IDX_2f69b957304dd03595c1f41481` (`cotizacion_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizacion_items`
--

LOCK TABLES `cotizacion_items` WRITE;
/*!40000 ALTER TABLE `cotizacion_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cotizacion_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizacion_versiones`
--

DROP TABLE IF EXISTS `cotizacion_versiones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cotizacion_versiones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `parent_version_id` int(11) DEFAULT NULL,
  `numero_version` int(11) NOT NULL,
  `version_label` varchar(20) NOT NULL DEFAULT 'v0.1',
  `etapa` varchar(50) NOT NULL DEFAULT 'BORRADOR',
  `creado_por_id` int(11) NOT NULL,
  `snapshot` longtext NOT NULL,
  `delta_changes` longtext DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `motivo` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `IDX_1d7f739acc192c983e3dc3acb7` (`parent_version_id`),
  KEY `IDX_6cb45ab4f1d5f3d6ec9a656697` (`cotizacion_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizacion_versiones`
--

LOCK TABLES `cotizacion_versiones` WRITE;
/*!40000 ALTER TABLE `cotizacion_versiones` DISABLE KEYS */;
/*!40000 ALTER TABLE `cotizacion_versiones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizaciones`
--

DROP TABLE IF EXISTS `cotizaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cotizaciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(50) NOT NULL,
  `numero` int(11) NOT NULL,
  `cliente_id` int(11) DEFAULT NULL,
  `obra_id` int(11) DEFAULT NULL,
  `creado_por_id` int(11) DEFAULT NULL,
  `aprobado_por_id` int(11) DEFAULT NULL,
  `direccion_obra` text DEFAULT NULL,
  `contacto_nombre` varchar(200) DEFAULT NULL,
  `contacto_fono` varchar(50) DEFAULT NULL,
  `contacto_email` varchar(100) DEFAULT NULL,
  `fecha_emision` date NOT NULL,
  `fecha_vigencia` date NOT NULL,
  `fecha_aprobacion` timestamp NULL DEFAULT NULL,
  `estado` enum('borrador','en_evaluacion','observada','validada_tecnica','generada','negociacion','aprobada','rechazada','vencida') NOT NULL DEFAULT 'borrador',
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `iva` decimal(5,2) NOT NULL DEFAULT 19.00,
  `requiere_factura` tinyint(4) NOT NULL DEFAULT 1,
  `precios_bloqueados` tinyint(4) NOT NULL DEFAULT 0,
  `fecha_bloqueo_precios` timestamp NULL DEFAULT NULL,
  `tiempo_estimado_arriendo` varchar(100) DEFAULT NULL,
  `validez_dias` int(11) NOT NULL DEFAULT 30,
  `forma_pago` text DEFAULT NULL,
  `plazo_entrega` varchar(200) DEFAULT NULL,
  `garantia` varchar(200) DEFAULT NULL,
  `condiciones_adicionales` text DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `etiqueta_interna` varchar(100) DEFAULT NULL,
  `responsable_firma` varchar(200) DEFAULT NULL,
  `notas` text DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `moneda` varchar(10) NOT NULL DEFAULT 'CLP',
  `revision_precios` tinyint(4) NOT NULL DEFAULT 0,
  `clausula_responsabilidad` text DEFAULT NULL,
  `clausula_penalizaciones` text DEFAULT NULL,
  `clausula_sustitucion` text DEFAULT NULL,
  `fecha_vencimiento_inspeccion_oca` date DEFAULT NULL,
  `version` int(11) NOT NULL DEFAULT 1,
  `tipo_grua` varchar(100) DEFAULT NULL,
  `modelo_grua` varchar(150) DEFAULT NULL,
  `capacidad_grua` decimal(10,2) DEFAULT NULL,
  `altura_maxima` decimal(10,2) DEFAULT NULL,
  `alcance_maximo` decimal(10,2) DEFAULT NULL,
  `alimentacion` varchar(100) DEFAULT NULL,
  `tipo_combustible` varchar(50) DEFAULT NULL,
  `potencia_nominal` decimal(10,2) DEFAULT NULL,
  `espacio_montaje` varchar(200) DEFAULT NULL,
  `anio_fabricacion` int(11) DEFAULT NULL,
  `antiguedad_equipo` int(11) DEFAULT NULL,
  `implementos_adicionales` text DEFAULT NULL,
  `certificados_tecnicos` text DEFAULT NULL,
  `transporte_costo` decimal(12,2) DEFAULT NULL,
  `transporte_plazo` varchar(100) DEFAULT NULL,
  `transporte_detalle` text DEFAULT NULL,
  `transporte_regreso_incluido` tinyint(4) NOT NULL DEFAULT 0,
  `transporte_recargo_finde` decimal(5,2) DEFAULT NULL,
  `montaje_costo` decimal(12,2) DEFAULT NULL,
  `desmontaje_costo` decimal(12,2) DEFAULT NULL,
  `montaje_tiempo_estimado` varchar(100) DEFAULT NULL,
  `montaje_altura_base` decimal(10,2) DEFAULT NULL,
  `montaje_recargo_altura` decimal(12,2) DEFAULT NULL,
  `montaje_recargo_finde` decimal(5,2) DEFAULT NULL,
  `viaticos_cuadrilla` decimal(12,2) DEFAULT NULL,
  `viaticos_dias` int(11) DEFAULT NULL,
  `incluye_operador` tinyint(4) NOT NULL DEFAULT 0,
  `operador_tarifa_diaria` decimal(12,2) DEFAULT NULL,
  `operador_tarifa_mensual` decimal(12,2) DEFAULT NULL,
  `operador_hora_extra_lv` decimal(12,2) DEFAULT NULL,
  `operador_hora_extra_finde` decimal(12,2) DEFAULT NULL,
  `operador_observaciones` text DEFAULT NULL,
  `combustible_incluido` tinyint(4) NOT NULL DEFAULT 0,
  `combustible_observaciones` text DEFAULT NULL,
  `energia_incluida` tinyint(4) NOT NULL DEFAULT 0,
  `tarifa_diaria` decimal(12,2) DEFAULT NULL,
  `tarifa_semanal` decimal(12,2) DEFAULT NULL,
  `tarifa_mensual` decimal(12,2) DEFAULT NULL,
  `descuento_semanal` decimal(5,2) DEFAULT NULL,
  `descuento_mensual` decimal(5,2) DEFAULT NULL,
  `hora_extra_lv` decimal(12,2) DEFAULT NULL,
  `hora_extra_sabado` decimal(12,2) DEFAULT NULL,
  `hora_extra_domingo_festivo` decimal(12,2) DEFAULT NULL,
  `tarifa_sabado_manana` decimal(12,2) DEFAULT NULL,
  `recargo_nocturno` decimal(5,2) DEFAULT NULL,
  `recargo_festivo` decimal(5,2) DEFAULT NULL,
  `seguro_equipo_incluido` tinyint(4) NOT NULL DEFAULT 1,
  `seguro_operador_incluido` tinyint(4) NOT NULL DEFAULT 1,
  `seguro_responsabilidad_civil` decimal(12,2) DEFAULT NULL,
  `seguro_observaciones` text DEFAULT NULL,
  `combustible_costo_estimado` decimal(12,2) DEFAULT NULL,
  `combustible_consumo_diario` decimal(10,2) DEFAULT NULL,
  `generador_electrico_costo` decimal(12,2) DEFAULT NULL,
  `permite_reajuste_tarifa` tinyint(4) NOT NULL DEFAULT 0,
  `recargo_altura_extra` decimal(5,2) DEFAULT NULL,
  `metros_altura_extra` decimal(10,2) DEFAULT NULL,
  `clausula_reajuste` text DEFAULT NULL,
  `otros_cargos` text DEFAULT NULL,
  `proveedor_razon_social` varchar(150) DEFAULT NULL,
  `proveedor_rut` varchar(20) DEFAULT NULL,
  `proveedor_giro` varchar(100) DEFAULT NULL,
  `proveedor_direccion` varchar(255) DEFAULT NULL,
  `proveedor_telefono` varchar(50) DEFAULT NULL,
  `proveedor_email` varchar(100) DEFAULT NULL,
  `cliente_rut` varchar(20) DEFAULT NULL,
  `cliente_razon_social` varchar(150) DEFAULT NULL,
  `cliente_giro` varchar(100) DEFAULT NULL,
  `cliente_direccion` varchar(255) DEFAULT NULL,
  `cliente_contacto_nombre` varchar(150) DEFAULT NULL,
  `cliente_contacto_email` varchar(100) DEFAULT NULL,
  `cliente_contacto_fono` varchar(50) DEFAULT NULL,
  `valores_incluyen_iva` tinyint(4) NOT NULL DEFAULT 0,
  `cuenta_bancaria_datos` text DEFAULT NULL,
  `condiciones_pago_detalle` text DEFAULT NULL,
  `orden_compra_cliente` varchar(100) DEFAULT NULL,
  `clausula_arbitraje` text DEFAULT NULL,
  `clausula_fuerza_mayor` text DEFAULT NULL,
  `vigencia_texto` varchar(200) DEFAULT NULL,
  `certificacion_maquina_vigente` tinyint(4) NOT NULL DEFAULT 1,
  `plan_montaje_incluido` tinyint(4) NOT NULL DEFAULT 0,
  `revision_estructural_terreno` tinyint(4) NOT NULL DEFAULT 0,
  `certificaciones_adicionales` text DEFAULT NULL,
  `resp_mantencion_preventiva` tinyint(4) NOT NULL DEFAULT 1,
  `resp_repuestos_desgaste` tinyint(4) NOT NULL DEFAULT 1,
  `resp_operador_haberes` tinyint(4) NOT NULL DEFAULT 1,
  `resp_combustible_abastecimiento` tinyint(4) NOT NULL DEFAULT 1,
  `resp_permisos_obra` tinyint(4) NOT NULL DEFAULT 1,
  `resp_entrega_epp` tinyint(4) NOT NULL DEFAULT 0,
  `resp_examenes_induccion` tinyint(4) NOT NULL DEFAULT 1,
  `exigencias_prevencion_riesgos` text DEFAULT NULL,
  `condiciones_entrega_segura` text DEFAULT NULL,
  `lugar_emision` varchar(100) NOT NULL DEFAULT 'Santiago',
  `firma_cliente_nombre` varchar(150) DEFAULT NULL,
  `firma_cliente_cargo` varchar(100) DEFAULT NULL,
  `firma_cliente_fecha` date DEFAULT NULL,
  `firma_cliente_rut` varchar(20) DEFAULT NULL,
  `firma_cliente_comentario` text DEFAULT NULL,
  `firma_proveedor_nombre` varchar(150) DEFAULT NULL,
  `firma_proveedor_cargo` varchar(100) DEFAULT NULL,
  `firma_proveedor_imagen_url` varchar(255) DEFAULT NULL,
  `requerimientos` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_9e72f325fc6fd5d23449b9352a` (`creado_por_id`),
  KEY `IDX_2cf99c6ac76073a218b239ddda` (`cliente_id`),
  KEY `IDX_50d425a21ac309c601ce2b7a66` (`estado`),
  KEY `IDX_1bc555bd9267f94a64385712e3` (`codigo`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizaciones`
--

LOCK TABLES `cotizaciones` WRITE;
/*!40000 ALTER TABLE `cotizaciones` DISABLE KEYS */;
INSERT INTO `cotizaciones` VALUES (1,'COT-2025-0001',1,0,NULL,NULL,NULL,'mall',NULL,NULL,NULL,'2025-12-11','2026-01-10',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,NULL,30,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-12 17:59:45','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(2,'COT-2025-0002',2,0,NULL,NULL,NULL,'Puerto Montt, Provincia de Llanquihue, Región de Los Lagos, Chile','Juan perez','+56 9 6621 0093 ','contact@abc.cl','2025-12-11','2026-01-10',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'30 días al contado','20 días habiles','7 Meses',NULL,NULL,'Construcción puente ',NULL,NULL,'2025-12-15 11:02:19','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(3,'COT-2025-0003',3,0,NULL,NULL,NULL,'Puerto Montt, Provincia de Llanquihue, Región de Los Lagos, Chile',NULL,NULL,NULL,'2025-12-10','2026-01-09',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,NULL,30,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-15 11:02:16','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(4,'COT-2025-0004',4,0,NULL,NULL,NULL,'Puerto Montt, Provincia de Llanquihue, Región de Los Lagos, Chile',NULL,NULL,NULL,'2025-12-10','2026-01-09',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,NULL,30,NULL,NULL,NULL,NULL,NULL,'Construcción puente',NULL,NULL,'2025-12-15 10:59:28','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(5,'COT-2025-0005',5,0,NULL,NULL,NULL,'Vitacura, Provincia de Santiago, Región Metropolitana de Santiago, Chile','','','','2025-12-13','2026-01-12',NULL,'',0.00,0.00,19.00,1,0,NULL,'',30,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-15 11:28:25','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(6,'COT-2025-0006',6,0,NULL,NULL,NULL,'Vitacura, Provincia de Santiago, Región Metropolitana de Santiago, Chile','','','','2025-12-13','2026-01-12',NULL,'',0.00,0.00,19.00,1,0,NULL,'',30,'30 dias al contado','20 días habiles','14 meses',NULL,NULL,NULL,NULL,NULL,'2025-12-15 11:37:22','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(7,'COT-2025-0007',7,0,NULL,NULL,NULL,'Providencia, Provincia de Santiago, Región Metropolitana de Santiago, Chile','Juan perez','+ 56 9 0093 2784','juan@abc.cl','2025-12-13','2026-01-12',NULL,'',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'20 dias al contado','20 dias habiles','7 meses ',NULL,NULL,NULL,NULL,NULL,'2025-12-15 11:42:44','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(8,'COT-2025-0008',8,0,NULL,NULL,NULL,'Vita, 1023, Salvador Reyes, Antofagasta, Provincia de Antofagasta, Región de Antofagasta, 1270199, Chile','juan perez','+ 56 9 0033 4656','juan@abc.cl','2025-12-13','2026-01-12',NULL,'',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'30 dias al contado','25 dias','12 Meses',NULL,NULL,'metro',NULL,NULL,'2025-12-15 11:46:32','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(9,'COT-2025-0009',9,0,NULL,NULL,NULL,'Vitacura, Provincia de Santiago, Región Metropolitana de Santiago, Chile','juan perez','+56 9 8803 8394','juan@abc.cl','2025-12-13','2026-01-12',NULL,'',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'25 dias al contado','15 dias habiles','12 meses',NULL,NULL,'metro',NULL,NULL,'2025-12-15 11:52:27','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 11:00:49.402216'),(10,'COT-2025-0010',10,4,NULL,11,NULL,'Vita, 1023, Salvador Reyes, Antofagasta, Provincia de Antofagasta, Región de Antofagasta, 1270199, Chile','juan perez','+56 9 0234 4432','juan@abc.cl','2025-12-13','2026-01-12',NULL,'',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'30 dias al contado','15 dias habiles','12 meses',NULL,NULL,'metro',NULL,NULL,'2025-12-15 13:50:27','UF',1,NULL,NULL,NULL,NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018'),(11,'COT-2025-0011',11,4,NULL,11,NULL,'vita','juan perez','+56 9 3321 3245','juanperez@abc.cl','2025-12-14','2026-01-13',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,'3 Meses ',30,'30 días al contado','15 días habiles','12 Meses',NULL,NULL,'Construcción metro',NULL,NULL,'2025-12-15 18:25:03','UF',1,'aaa','bbb','ccc',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018'),(12,'COT-2025-0012',12,4,NULL,1,NULL,'Calle Test 123','Juan Test','+56912345678',NULL,'2025-12-14','2026-01-13',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,NULL,30,NULL,NULL,NULL,NULL,NULL,'Test Proyecto',NULL,NULL,'2025-12-15 18:25:05','UF',1,'El arrendatario asume total responsabilidad por el cuidado y mantención diaria del equipo. En caso de siniestro, pérdida o robo, deberá indemnizar el 100% del valor de reposición. Cualquier daño por negligencia será de cargo del cliente. Se prohíben reparaciones sin autorización escrita.','El incumplimiento en la devolución del equipo generará una multa de 1.5 veces la tarifa diaria por cada día de retraso. El incumplimiento del plan de mantenimiento facultará al Arrendador para ejecutar las labores con cargo al cliente mas un 20% de gastos de administración.','El Arrendador podrá sustituir el equipo por otro de similares o superiores características técnicas por razones operativas o de fuerza mayor, previo aviso al Arrendatario, sin que esto genere indemnización alguna.',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018'),(13,'COT-2025-0013',13,4,NULL,11,NULL,'vitacura','Juan Perez','+56 9 2341 1140','juanperez@ac.cl','2025-12-14','2026-01-13',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'30 días al contado','15 días habiles','12 Meses',NULL,NULL,'Construcción Metro',NULL,NULL,'2025-12-15 18:25:00','UF',1,'aaa','bbb','ccc',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018'),(14,'COT-2025-0014',14,4,NULL,11,NULL,'vitacura','Juan Perez','+56 9 2341 1140','juanperez@ac.cl','2025-12-14','2026-01-13',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'30 días al contado','15 días habiles','12 Meses',NULL,NULL,'Construcción Metro',NULL,NULL,'2025-12-15 18:25:08','UF',1,'aaa','bbb','ccc',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018'),(15,'COT-2025-0015',15,4,NULL,11,NULL,'vitacura','Juan Perez','+56 9 0013 3215','juanperez@abc.cl','2025-12-14','2026-01-13',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'30 días al contado','15 días habiles','12 Meses',NULL,NULL,'Construcción Metro',NULL,NULL,'2025-12-15 18:24:58','UF',1,'aaa','bb','ccc',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018'),(16,'COT-2025-0016',16,4,NULL,11,NULL,'vitacura','Juan Perez','+56 9 0013 3215','juanperez@abc.cl','2025-12-14','2026-01-13',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,'3 Meses',30,'30 días al contado','15 días habiles','12 Meses',NULL,NULL,'Construcción Metro',NULL,NULL,'2025-12-15 18:24:55','UF',1,'aaa','bb','ccc',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,0,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,NULL,NULL,1,0,0,NULL,1,1,1,1,1,0,1,NULL,NULL,'Santiago',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018'),(17,'COT-2025-0017',17,4,NULL,11,NULL,'2450, Avenida Independencia, Población Artesanos La Unión, Independencia, Provincia de Santiago, Región Metropolitana de Santiago, 8380741, Chile','Juan Peréz','+56 9 8675 4321','jperez@constructoraandes.cl','2026-02-14','2026-08-14',NULL,'borrador',0.00,0.00,19.00,1,0,NULL,'8 Meses',30,'30 días en transferencia','15 días habiles','10 Meses',NULL,NULL,'Edificio Vista Norte',NULL,'Campo libre para condiciones especiales\n\nExclusiones explícitas',NULL,'UF',1,'El cliente será responsable por cualquier daño, pérdida o deterioro del equipo que no sea atribuible al desgaste normal por uso, obligándose a asumir los costos de reparación o reposición correspondientes.','Los retrasos imputables al cliente que afecten el montaje, operación o desmontaje del equipo podrán generar cargos adicionales conforme a las tarifas vigentes.','El proveedor se reserva el derecho de sustituir el equipo cotizado por otro de características técnicas equivalentes o superiores, en caso de fuerza mayor o indisponibilidad operativa.',NULL,1,'','',NULL,NULL,NULL,'','',NULL,'',NULL,NULL,'','',NULL,'','',0,NULL,NULL,NULL,'',NULL,NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,'',0,'',0,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,1,NULL,'',NULL,NULL,NULL,0,NULL,NULL,'','','Grúas Torres SPA','76.123.456-7','Arriendo de Maquinaria','Av. Industrial 1234, Santiago','+56 2 2345 6789','contacto@gruastorres.cl','22687154-3','Constructora ABC SPA','Construccion de edificios','Av. providencia','Juan Pérez','juan@abc.cl','+56989890022',0,'Banco Estado, Cta Cte 123456789, RUT 76.123.456-7','','','','','Válido por 30 días',1,0,0,'',1,1,1,1,1,0,1,'','','Santiago','','',NULL,'','','Juan Pérez','Ejecutivo Comercial','','Uso Principal de la Grúa:\n☑ Hormigonado\n☑ Izaje de moldajes\n⬜ Montaje metálico\n\nCarga Máxima Estimada: 2.000 kg\n\nCarga Típica: 800 – 1.200 kg\n\nRadio Máximo Requerido: 45 m\n\nAltura Mínima Requerida: 60 m\n\nFrecuencia de Izaje: Alta\n\nInterferencia con Otras Grúas: No','2025-12-16 10:44:37.322754','2025-12-16 10:44:37.342018');
/*!40000 ALTER TABLE `cotizaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_segments`
--

DROP TABLE IF EXISTS `customer_segments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `customer_segments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `priceListId` varchar(255) NOT NULL DEFAULT 'standard',
  `priority` int(11) NOT NULL DEFAULT 0,
  `active` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_segments`
--

LOCK TABLES `customer_segments` WRITE;
/*!40000 ALTER TABLE `customer_segments` DISABLE KEYS */;
/*!40000 ALTER TABLE `customer_segments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `discount_policies`
--

DROP TABLE IF EXISTS `discount_policies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `discount_policies` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `minQuantity` int(11) NOT NULL,
  `minDurationMonths` int(11) DEFAULT NULL,
  `type` enum('PERCENTAGE','FIXED_PRICE') NOT NULL DEFAULT 'PERCENTAGE',
  `value` decimal(10,2) NOT NULL,
  `overrideCatalog` tinyint(4) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `discount_policies`
--

LOCK TABLES `discount_policies` WRITE;
/*!40000 ALTER TABLE `discount_policies` DISABLE KEYS */;
/*!40000 ALTER TABLE `discount_policies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `documentos_generados`
--

DROP TABLE IF EXISTS `documentos_generados`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `documentos_generados` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `plantilla_id` int(11) DEFAULT NULL,
  `tipo_documento` enum('cotizacion','factura','orden_compra','contrato') NOT NULL,
  `formato` enum('pdf','excel','word') NOT NULL,
  `nombre_archivo` varchar(255) NOT NULL,
  `ruta_archivo` varchar(500) NOT NULL,
  `tamanio_bytes` bigint(20) NOT NULL,
  `hash_archivo` varchar(64) DEFAULT NULL COMMENT 'SHA256 del archivo',
  `token_publico` varchar(100) DEFAULT NULL COMMENT 'Token para acceso público',
  `url_publica` varchar(500) DEFAULT NULL,
  `fecha_expiracion_enlace` timestamp NULL DEFAULT NULL,
  `veces_descargado` int(11) NOT NULL DEFAULT 0,
  `fecha_ultima_descarga` timestamp NULL DEFAULT NULL,
  `visto_por_cliente` tinyint(1) NOT NULL DEFAULT 0,
  `fecha_visto` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `generado_por` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_publico` (`token_publico`),
  KEY `fk_doc_plantilla` (`plantilla_id`),
  KEY `fk_doc_generador` (`generado_por`),
  KEY `idx_cotizacion` (`cotizacion_id`),
  KEY `idx_token` (`token_publico`),
  KEY `idx_tipo_formato` (`tipo_documento`,`formato`),
  KEY `idx_fecha_expiracion` (`fecha_expiracion_enlace`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `documentos_generados`
--

LOCK TABLES `documentos_generados` WRITE;
/*!40000 ALTER TABLE `documentos_generados` DISABLE KEYS */;
/*!40000 ALTER TABLE `documentos_generados` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipo_componentes`
--

DROP TABLE IF EXISTS `equipo_componentes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipo_componentes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) NOT NULL,
  `tipo` varchar(255) DEFAULT NULL,
  `costo_arriendo` decimal(10,2) NOT NULL DEFAULT 0.00,
  `costo_logistica` decimal(10,2) NOT NULL DEFAULT 0.00,
  `stock_total` int(11) NOT NULL DEFAULT 0,
  `stock_disponible` int(11) NOT NULL DEFAULT 0,
  `equipo_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipo_componentes`
--

LOCK TABLES `equipo_componentes` WRITE;
/*!40000 ALTER TABLE `equipo_componentes` DISABLE KEYS */;
/*!40000 ALTER TABLE `equipo_componentes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipo_mantenimientos`
--

DROP TABLE IF EXISTS `equipo_mantenimientos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipo_mantenimientos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `fecha_programada` date NOT NULL,
  `fecha_realizada` date DEFAULT NULL,
  `estado` enum('PENDIENTE','EN_CURSO','COMPLETADO','VENCIDO') NOT NULL DEFAULT 'PENDIENTE',
  `tipo` enum('PREVENTIVO','CORRECTIVO','PREDICTIVO','INSPECCION') NOT NULL DEFAULT 'PREVENTIVO',
  `observaciones` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_equipo_id` (`equipo_id`),
  KEY `idx_estado` (`estado`),
  KEY `idx_fecha_programada` (`fecha_programada`),
  KEY `idx_tipo` (`tipo`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipo_mantenimientos`
--

LOCK TABLES `equipo_mantenimientos` WRITE;
/*!40000 ALTER TABLE `equipo_mantenimientos` DISABLE KEYS */;
INSERT INTO `equipo_mantenimientos` VALUES (1,2,'Inspección Mensual Preventiva','Inspección preventiva a Grúa Torre Q-332 ','2025-12-16','2025-12-10','COMPLETADO','PREVENTIVO','','2025-12-10 14:45:03','2025-12-10 14:53:02'),(2,2,'Mantenimiento Preventivo','Mantenimiento Preventivo Grúa Torre Q-332','2025-12-12','2025-12-16','COMPLETADO','PREVENTIVO','','2025-12-10 18:43:00','2025-12-10 18:57:46'),(3,2,'Cambio de aceite de motor','Cambio de aceite de motor en grúa torre Q-332','2025-12-11','2025-12-12','COMPLETADO','CORRECTIVO','','2025-12-10 18:45:18','2025-12-10 18:57:54');
/*!40000 ALTER TABLE `equipo_mantenimientos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos`
--

DROP TABLE IF EXISTS `equipos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tipo` enum('GRUA_TORRE','GRUA_MOVIL','PLUMA','EQUIPO_APOYO','OTRO') NOT NULL,
  `estado` enum('OPERATIVA','MANTENCION','FUERA_SERVICIO','BAJA') NOT NULL DEFAULT 'OPERATIVA',
  `altura_max` decimal(8,2) NOT NULL,
  `capacidad_max` decimal(8,2) NOT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `creado_por` int(11) DEFAULT NULL,
  `actualizado_por` int(11) DEFAULT NULL,
  `marca` varchar(100) DEFAULT NULL,
  `modelo` varchar(100) DEFAULT NULL,
  `estadoComercial` enum('DISPONIBLE','RESERVADO','COMPROMETIDO','NO_DISPONIBLE') NOT NULL DEFAULT 'DISPONIBLE',
  `cotizacion_actual_id` int(11) DEFAULT NULL,
  `valor_adquisicion` decimal(12,2) NOT NULL DEFAULT 0.00,
  `vida_util_anios` int(11) NOT NULL DEFAULT 10,
  `costo_seguro_anual` decimal(10,2) NOT NULL DEFAULT 0.00,
  `costo_mantenimiento_mensual` decimal(10,2) NOT NULL DEFAULT 0.00,
  `costo_operador_mensual` decimal(10,2) NOT NULL DEFAULT 0.00,
  `peso_elevacion_nominal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `peso_efectivo_elevacion` decimal(10,2) NOT NULL DEFAULT 0.00,
  `amplitud_max` decimal(8,2) NOT NULL DEFAULT 0.00,
  `momento_nominal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `nivelTrabajo` enum('A1','A2','A3','A4','A5','A6','A7','A8') NOT NULL DEFAULT 'A4',
  `nombre` varchar(150) NOT NULL,
  `descripcion` varchar(500) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos`
--

LOCK TABLES `equipos` WRITE;
/*!40000 ALTER TABLE `equipos` DISABLE KEYS */;
INSERT INTO `equipos` VALUES (1,'GRUA_TORRE','OPERATIVA',100.00,20.00,NULL,NULL,NULL,NULL,NULL,'DISPONIBLE',NULL,0.00,10,0.00,0.00,0.00,0.00,0.00,0.00,0.00,'A4','',NULL,'2025-12-16 10:30:11.739067','2025-12-16 11:00:49.429953'),(2,'GRUA_TORRE','OPERATIVA',45.00,6.00,NULL,NULL,NULL,NULL,NULL,'DISPONIBLE',NULL,0.00,10,0.00,0.00,0.00,0.00,0.00,0.00,0.00,'A4','',NULL,'2025-12-16 10:30:11.739067','2025-12-16 11:00:49.429953');
/*!40000 ALTER TABLE `equipos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos_configuraciones`
--

DROP TABLE IF EXISTS `equipos_configuraciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipos_configuraciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `tipo_pluma` varchar(100) NOT NULL,
  `largo_pluma` decimal(10,2) NOT NULL DEFAULT 0.00,
  `angulo_min` decimal(5,2) NOT NULL DEFAULT 0.00,
  `angulo_max` decimal(5,2) NOT NULL DEFAULT 0.00,
  `peso_pluma` decimal(10,2) NOT NULL DEFAULT 0.00,
  `capacidad_punta` decimal(10,2) NOT NULL DEFAULT 0.00,
  `contrapluma_largo` decimal(10,2) NOT NULL DEFAULT 0.00,
  `contrapluma_peso` decimal(10,2) NOT NULL DEFAULT 0.00,
  `capacidad_max_contrapesos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `altura_total` decimal(10,2) NOT NULL,
  `base` varchar(100) NOT NULL,
  `contrapeso` decimal(10,2) NOT NULL,
  `resumen` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  `secciones_torre` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`secciones_torre`)),
  `tramos_pluma` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`tramos_pluma`)),
  PRIMARY KEY (`id`),
  UNIQUE KEY `REL_642ce9e65e6831a681cf82a8e7` (`equipo_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos_configuraciones`
--

LOCK TABLES `equipos_configuraciones` WRITE;
/*!40000 ALTER TABLE `equipos_configuraciones` DISABLE KEYS */;
INSERT INTO `equipos_configuraciones` VALUES (1,2,'Estandar',15.50,0.00,85.00,1.16,19.97,11.50,0.52,1.98,33.00,'Fija',38.25,'Estandar | H.Total: 33m | Base: Fija | Secciones: 7 | Contrapeso: 38.25T','2025-12-16 10:44:34.991927','2025-12-16 10:44:35.018743',NULL,NULL),(2,1,'Estandar',25.50,0.00,85.00,1.91,2.22,16.00,0.72,3.02,47.00,'Fija',6.61,'Estandar | H.Total: 47m | Base: Fija | Secciones: 10 | Contrapeso: 6.61T','2025-12-16 10:44:34.991927','2025-12-16 10:44:35.018743',NULL,NULL);
/*!40000 ALTER TABLE `equipos_configuraciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos_eventos`
--

DROP TABLE IF EXISTS `equipos_eventos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipos_eventos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `tipo_evento` enum('TRASLADO','INICIO_OBRA','FIN_OBRA','RESERVA') NOT NULL,
  `fecha` datetime NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  `datos` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`datos`)),
  PRIMARY KEY (`id`),
  KEY `IDX_d664b6dd517a323282c6885ed0` (`equipo_id`),
  KEY `IDX_1b1cbac53f87713aac0fb26adf` (`fecha`),
  KEY `IDX_083c6c57098de05e4d82b5f317` (`equipo_id`,`fecha`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos_eventos`
--

LOCK TABLES `equipos_eventos` WRITE;
/*!40000 ALTER TABLE `equipos_eventos` DISABLE KEYS */;
/*!40000 ALTER TABLE `equipos_eventos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos_mantenimiento`
--

DROP TABLE IF EXISTS `equipos_mantenimiento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipos_mantenimiento` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `tipo` enum('PREVENTIVO','CORRECTIVO','PREDICTIVO','INSPECCION') NOT NULL,
  `estado` enum('PENDIENTE','EN_CURSO','COMPLETADO','VENCIDO') NOT NULL DEFAULT 'PENDIENTE',
  `observaciones` text DEFAULT NULL,
  `fecha_programada` date DEFAULT NULL,
  `fecha_realizada` date DEFAULT NULL,
  `adjunto` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos_mantenimiento`
--

LOCK TABLES `equipos_mantenimiento` WRITE;
/*!40000 ALTER TABLE `equipos_mantenimiento` DISABLE KEYS */;
/*!40000 ALTER TABLE `equipos_mantenimiento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos_precios`
--

DROP TABLE IF EXISTS `equipos_precios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipos_precios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `tipo_tarifa` enum('venta','renta_dia','renta_semana','renta_mes') NOT NULL,
  `precio_base` decimal(12,2) NOT NULL CHECK (`precio_base` > 0),
  `precio_minimo` decimal(12,2) DEFAULT NULL CHECK (`precio_minimo` >= 0),
  `costo_operacional` decimal(12,2) DEFAULT NULL,
  `costo_mantenimiento` decimal(12,2) DEFAULT NULL,
  `fecha_inicio` date NOT NULL DEFAULT curdate(),
  `fecha_fin` date DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `creado_por` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_precio_creador` (`creado_por`),
  KEY `idx_equipo_tarifa` (`equipo_id`,`tipo_tarifa`),
  KEY `idx_activo` (`activo`),
  KEY `idx_vigencia` (`fecha_inicio`,`fecha_fin`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos_precios`
--

LOCK TABLES `equipos_precios` WRITE;
/*!40000 ALTER TABLE `equipos_precios` DISABLE KEYS */;
INSERT INTO `equipos_precios` VALUES (1,1,'venta',50000000.00,45000000.00,30000000.00,2000000.00,'2025-12-12',NULL,1,'2025-12-12 12:32:58','2025-12-12 12:32:58',1),(2,1,'renta_dia',150000.00,120000.00,80000.00,10000.00,'2025-12-12',NULL,1,'2025-12-12 12:32:58','2025-12-12 12:32:58',1),(3,1,'renta_semana',900000.00,750000.00,500000.00,50000.00,'2025-12-12',NULL,1,'2025-12-12 12:32:58','2025-12-12 12:32:58',1),(4,1,'renta_mes',3000000.00,2500000.00,1800000.00,150000.00,'2025-12-12',NULL,1,'2025-12-12 12:32:58','2025-12-12 12:32:58',1);
/*!40000 ALTER TABLE `equipos_precios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos_reservas`
--

DROP TABLE IF EXISTS `equipos_reservas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipos_reservas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `obra_id` int(11) NOT NULL,
  `fecha_inicio` datetime NOT NULL,
  `fecha_fin` datetime NOT NULL,
  `estado` enum('ACTIVA','PROGRAMADA','CANCELADA') NOT NULL DEFAULT 'PROGRAMADA',
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_3d489f3bf64c0ad5461454747e` (`equipo_id`),
  KEY `IDX_4490dd1b54688f8c9b23efe05e` (`fecha_inicio`),
  KEY `IDX_0f733cccda95a6f170f46bd51e` (`fecha_fin`),
  KEY `IDX_c7cd3f20108589dcf1cf507a17` (`estado`),
  KEY `IDX_e66a320b59529b65ce720a842b` (`equipo_id`,`fecha_inicio`,`fecha_fin`),
  KEY `IDX_be2705a81d9f55bdb5e108dfac` (`equipo_id`,`estado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos_reservas`
--

LOCK TABLES `equipos_reservas` WRITE;
/*!40000 ALTER TABLE `equipos_reservas` DISABLE KEYS */;
/*!40000 ALTER TABLE `equipos_reservas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos_ubicaciones`
--

DROP TABLE IF EXISTS `equipos_ubicaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipos_ubicaciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `tipo_ubicacion` enum('PATIO','OBRA') NOT NULL DEFAULT 'PATIO',
  `obra_id` int(11) DEFAULT NULL,
  `lat` decimal(10,8) NOT NULL,
  `lng` decimal(11,8) NOT NULL,
  `direccion` text DEFAULT NULL,
  `nombre_obra` varchar(255) DEFAULT NULL,
  `fecha_inicio` datetime NOT NULL,
  `fecha_fin` datetime DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_3e859c2dd496e307e12e5ceebe` (`equipo_id`),
  KEY `IDX_a6cf70c8cc9d348e0a31671598` (`fecha_inicio`),
  KEY `IDX_ece583da3b7080c007248b882a` (`fecha_fin`),
  KEY `IDX_2996e48e69dd56f2d11d2bf6c9` (`equipo_id`,`fecha_fin`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos_ubicaciones`
--

LOCK TABLES `equipos_ubicaciones` WRITE;
/*!40000 ALTER TABLE `equipos_ubicaciones` DISABLE KEYS */;
INSERT INTO `equipos_ubicaciones` VALUES (1,1,'PATIO',NULL,-33.44890000,-70.66930000,NULL,NULL,'2025-12-10 16:40:09','2025-12-10 17:14:49','2025-12-16 10:44:35.080126','2025-12-16 10:44:35.095315'),(2,2,'PATIO',NULL,-33.44890000,-70.66930000,NULL,NULL,'2025-12-10 16:40:09','2025-12-10 17:03:41','2025-12-16 10:44:35.080126','2025-12-16 10:44:35.095315'),(4,2,'OBRA',2147483647,-33.51755640,-70.59837280,'Mall Plaza Vespucio, 7110, Avenida Vicuña Mackenna Oriente, Bellavista de La Florida, La Florida, Provincia de Santiago, Región Metropolitana de Santiago, 8231472, Chile','Constructora SPA','2025-12-10 17:03:41',NULL,'2025-12-16 10:44:35.080126','2025-12-16 10:44:35.095315');
/*!40000 ALTER TABLE `equipos_ubicaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `governance_policies`
--

DROP TABLE IF EXISTS `governance_policies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `governance_policies` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `actionName` varchar(255) NOT NULL,
  `requiresApproval` tinyint(4) NOT NULL DEFAULT 0,
  `approverRole` varchar(255) NOT NULL,
  `auditEnabled` tinyint(4) NOT NULL DEFAULT 1,
  `updatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `governance_policies`
--

LOCK TABLES `governance_policies` WRITE;
/*!40000 ALTER TABLE `governance_policies` DISABLE KEYS */;
INSERT INTO `governance_policies` VALUES (1,'CHANGE_BASE_PRICE',1,'FINANCE_MANAGER',1,'2025-12-16 11:03:18.912535'),(2,'APPROVE_CONTRACT_B2B',1,'SALES_DIRECTOR',1,'2025-12-16 11:03:18.916551'),(3,'DELETE_ASSET',1,'OPS_MANAGER',1,'2025-12-16 11:03:18.919257'),(4,'UPDATE_SYSTEM_CONFIG',0,'ADMIN',1,'2025-12-16 11:03:18.921558');
/*!40000 ALTER TABLE `governance_policies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `integration_config`
--

DROP TABLE IF EXISTS `integration_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `integration_config` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `systemName` varchar(255) NOT NULL,
  `endpointUrl` varchar(255) NOT NULL,
  `type` varchar(255) NOT NULL DEFAULT 'REST',
  `isActive` tinyint(4) NOT NULL DEFAULT 1,
  `syncIntervalSeconds` int(11) NOT NULL DEFAULT 300,
  `lastSyncStatus` varchar(255) DEFAULT NULL,
  `lastSyncAt` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `integration_config`
--

LOCK TABLES `integration_config` WRITE;
/*!40000 ALTER TABLE `integration_config` DISABLE KEYS */;
/*!40000 ALTER TABLE `integration_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `integration_logs`
--

DROP TABLE IF EXISTS `integration_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `integration_logs` (
  `id` varchar(36) NOT NULL,
  `systemName` varchar(255) NOT NULL,
  `action` varchar(255) NOT NULL,
  `status` varchar(255) NOT NULL,
  `details` text DEFAULT NULL,
  `latencyMs` int(11) DEFAULT NULL,
  `timestamp` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `integration_logs`
--

LOCK TABLES `integration_logs` WRITE;
/*!40000 ALTER TABLE `integration_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `integration_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kpi_targets`
--

DROP TABLE IF EXISTS `kpi_targets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kpi_targets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL,
  `targetValue` decimal(10,2) NOT NULL,
  `unit` varchar(255) NOT NULL,
  `warningThreshold` int(11) DEFAULT NULL,
  `updatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kpi_targets`
--

LOCK TABLES `kpi_targets` WRITE;
/*!40000 ALTER TABLE `kpi_targets` DISABLE KEYS */;
INSERT INTO `kpi_targets` VALUES (1,'Tasa Conversión Global','SALES',20.00,'%',15,'2025-12-16 11:03:18.867485'),(2,'Ciclo Venta Promedio','SALES',14.00,'Days',20,'2025-12-16 11:03:18.880924'),(3,'OEE Flota Grúas','OPERATIONS',85.00,'%',75,'2025-12-16 11:03:18.891483'),(4,'MTTR Promedio','OPERATIONS',48.00,'Hours',72,'2025-12-16 11:03:18.895153'),(5,'Tasa Abandono (Churn)','SALES',5.00,'%',8,'2025-12-16 11:03:18.898280');
/*!40000 ALTER TABLE `kpi_targets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movimiento_equipos`
--

DROP TABLE IF EXISTS `movimiento_equipos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `movimiento_equipos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `obra_origen_id` int(11) DEFAULT NULL,
  `obra_destino_id` int(11) NOT NULL,
  `fecha_salida` datetime NOT NULL,
  `fecha_llegada_estimada` datetime NOT NULL,
  `estado` enum('PENDIENTE','EN_CURSO','COMPLETADO') NOT NULL DEFAULT 'PENDIENTE',
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  KEY `IDX_35fe92f8afc94212fc588b6331` (`equipo_id`),
  KEY `IDX_61a9c3f106fa7aabd6b57148e8` (`fecha_salida`),
  KEY `IDX_5787803c0e30a8aa90cc234c56` (`estado`),
  KEY `IDX_577d24eb766abbb6895b3c1ee1` (`equipo_id`,`estado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movimiento_equipos`
--

LOCK TABLES `movimiento_equipos` WRITE;
/*!40000 ALTER TABLE `movimiento_equipos` DISABLE KEYS */;
/*!40000 ALTER TABLE `movimiento_equipos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `network_config`
--

DROP TABLE IF EXISTS `network_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `network_config` (
  `id` varchar(36) NOT NULL,
  `backendPort` int(11) NOT NULL DEFAULT 3000,
  `frontendPort` int(11) NOT NULL DEFAULT 4200,
  `corsEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `corsOrigins` text NOT NULL,
  `apiPrefix` varchar(50) NOT NULL DEFAULT '/api/v1',
  `rateLimitEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `rateLimitMax` int(11) NOT NULL DEFAULT 100,
  `rateLimitWindow` int(11) NOT NULL DEFAULT 15,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `network_config`
--

LOCK TABLES `network_config` WRITE;
/*!40000 ALTER TABLE `network_config` DISABLE KEYS */;
/*!40000 ALTER TABLE `network_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ordenes_trabajo`
--

DROP TABLE IF EXISTS `ordenes_trabajo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ordenes_trabajo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(255) NOT NULL,
  `tipo` varchar(20) NOT NULL,
  `cotizacion_id` int(11) DEFAULT NULL,
  `fecha_programada` date DEFAULT NULL,
  `direccion_origen` text DEFAULT NULL,
  `direccion_destino` text DEFAULT NULL,
  `instrucciones` text DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'pendiente',
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `creado_por_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_52b6da1a0dccc586847ec1380c` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ordenes_trabajo`
--

LOCK TABLES `ordenes_trabajo` WRITE;
/*!40000 ALTER TABLE `ordenes_trabajo` DISABLE KEYS */;
/*!40000 ALTER TABLE `ordenes_trabajo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_terms`
--

DROP TABLE IF EXISTS `payment_terms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payment_terms` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `days` int(11) NOT NULL,
  `requiresApproval` tinyint(4) NOT NULL DEFAULT 0,
  `lateFeePercent` decimal(5,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_terms`
--

LOCK TABLES `payment_terms` WRITE;
/*!40000 ALTER TABLE `payment_terms` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_terms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proyecto_historial`
--

DROP TABLE IF EXISTS `proyecto_historial`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `proyecto_historial` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `proyecto_id` int(11) NOT NULL,
  `evento` enum('creacion','cambio_estado','cotizacion_asociada','cotizacion_aprobada','modificacion','comentario') NOT NULL,
  `estado_anterior` varchar(50) DEFAULT NULL,
  `estado_nuevo` varchar(50) DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `cotizacion_id` int(11) DEFAULT NULL,
  `realizado_por` int(11) NOT NULL,
  `fecha` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_proyecto_hist_cotizacion` (`cotizacion_id`),
  KEY `fk_proyecto_hist_usuario` (`realizado_por`),
  KEY `idx_proyecto_hist_proyecto` (`proyecto_id`),
  KEY `idx_proyecto_hist_fecha` (`fecha`),
  KEY `idx_proyecto_hist_evento` (`evento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Historial de cambios en proyectos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proyecto_historial`
--

LOCK TABLES `proyecto_historial` WRITE;
/*!40000 ALTER TABLE `proyecto_historial` DISABLE KEYS */;
/*!40000 ALTER TABLE `proyecto_historial` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proyectos`
--

DROP TABLE IF EXISTS `proyectos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `proyectos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` int(10) unsigned NOT NULL,
  `codigo` varchar(50) NOT NULL COMMENT 'OBRA-2025-0001',
  `nombre` varchar(200) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `direccion` text DEFAULT NULL,
  `comuna` varchar(100) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `region` varchar(100) DEFAULT NULL,
  `coordenadas_gps` varchar(100) DEFAULT NULL,
  `fecha_inicio` date DEFAULT NULL,
  `fecha_fin_estimada` date DEFAULT NULL,
  `fecha_fin_real` date DEFAULT NULL,
  `estado` enum('cotizado','abierta','en_ejecucion','suspendida','finalizada','cancelada') NOT NULL DEFAULT 'cotizado',
  `presupuesto_estimado` decimal(12,2) DEFAULT NULL,
  `presupuesto_aprobado` decimal(12,2) DEFAULT NULL,
  `responsable_cliente` varchar(200) DEFAULT NULL,
  `responsable_interno` int(11) DEFAULT NULL,
  `notas` text DEFAULT NULL,
  `prioridad` enum('baja','media','alta','urgente') DEFAULT 'media',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  `creado_por` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `codigo` (`codigo`),
  KEY `fk_proyecto_responsable` (`responsable_interno`),
  KEY `fk_proyecto_creador` (`creado_por`),
  KEY `idx_proyecto_cliente` (`cliente_id`),
  KEY `idx_proyecto_estado` (`estado`),
  KEY `idx_proyecto_codigo` (`codigo`),
  KEY `idx_proyecto_fechas` (`fecha_inicio`,`fecha_fin_estimada`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Proyectos/Obras asociadas a clientes';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proyectos`
--

LOCK TABLES `proyectos` WRITE;
/*!40000 ALTER TABLE `proyectos` DISABLE KEYS */;
/*!40000 ALTER TABLE `proyectos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `registros_horas`
--

DROP TABLE IF EXISTS `registros_horas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `registros_horas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipo_id` int(11) NOT NULL,
  `orden_trabajo_id` int(11) DEFAULT NULL,
  `fecha` date NOT NULL,
  `horometro_inicial` decimal(10,2) NOT NULL,
  `horometro_final` decimal(10,2) NOT NULL,
  `horas_trabajadas` decimal(10,2) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `reportado_por_id` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `registros_horas`
--

LOCK TABLES `registros_horas` WRITE;
/*!40000 ALTER TABLE `registros_horas` DISABLE KEYS */;
/*!40000 ALTER TABLE `registros_horas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `security_config`
--

DROP TABLE IF EXISTS `security_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `security_config` (
  `id` varchar(36) NOT NULL,
  `firewallEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `autoBackupEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `autoBackupInterval` int(11) NOT NULL DEFAULT 24,
  `backupRetentionDays` int(11) NOT NULL DEFAULT 30,
  `twoFactorEnabled` tinyint(1) NOT NULL DEFAULT 0,
  `auditLogEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `auditLogRetentionDays` int(11) NOT NULL DEFAULT 90,
  `encryptionEnabled` tinyint(1) NOT NULL DEFAULT 1,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `lastBackupAt` datetime DEFAULT NULL,
  `nextBackupAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `security_config`
--

LOCK TABLES `security_config` WRITE;
/*!40000 ALTER TABLE `security_config` DISABLE KEYS */;
INSERT INTO `security_config` VALUES ('14b422dc-da8d-11f0-9aee-f875a4d9aee7',1,1,24,30,0,1,90,1,1,'2025-12-16 11:39:34.978580','2025-12-16 14:04:25','2025-12-17 14:04:25'),('71100fa3-da93-11f0-9aee-f875a4d9aee7',1,1,24,30,0,1,90,1,1,'2025-12-16 12:25:06.786496',NULL,NULL);
/*!40000 ALTER TABLE `security_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_alerts`
--

DROP TABLE IF EXISTS `system_alerts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `system_alerts` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `type` enum('critical','warning','info') NOT NULL DEFAULT 'info',
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(4) NOT NULL DEFAULT 0,
  `trigger_source` enum('license','security','system','transaction','login') NOT NULL DEFAULT 'system',
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_alerts`
--

LOCK TABLES `system_alerts` WRITE;
/*!40000 ALTER TABLE `system_alerts` DISABLE KEYS */;
INSERT INTO `system_alerts` VALUES (9,'critical','🚨 Intento de Login Fallido - Contraseña Incorrecta','El usuario \"super_admin\" (superadmin@gye.cl) intentó iniciar sesión con una contraseña incorrecta. Si no fuiste tú, tu cuenta podría estar comprometida.',1,'login','2025-12-11 12:21:30.962626'),(10,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"superadminaaa@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-11 12:22:48.302363'),(11,'critical','🚨 Intento de Login Fallido - Contraseña Incorrecta','El usuario \"super_admin\" (superadmin@gye.cl) intentó iniciar sesión con una contraseña incorrecta. Si no fuiste tú, tu cuenta podría estar comprometida.',1,'login','2025-12-11 12:24:10.894194'),(12,'critical','🚨 Intento de Login Fallido - Contraseña Incorrecta','El usuario \"super_admin\" (superadmin@gye.cl) intentó iniciar sesión con una contraseña incorrecta. Si no fuiste tú, tu cuenta podría estar comprometida.',1,'login','2025-12-11 12:33:04.419519'),(13,'critical','🚨 Intento de Login Fallido - Contraseña Incorrecta','El usuario \"super_admin\" (superadmin@gye.cl) intentó iniciar sesión con una contraseña incorrecta. Si no fuiste tú, tu cuenta podría estar comprometida.',1,'login','2025-12-11 12:40:00.440016'),(14,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"aaaa@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-11 12:55:36.911588'),(15,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"jhfdskjsanf@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-11 14:11:07.718580'),(16,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"admin@example.com\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-11 15:57:51.941707'),(17,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"superadmin@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-12 13:09:21.008845'),(18,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"superadmin@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-12 13:09:27.540847'),(19,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"superadmin@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-12 14:39:15.615362'),(20,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"superadmin@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-12 14:39:30.197474'),(21,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"formferia@gmail.com\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-12 14:40:02.204192'),(22,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"superadmin@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-12 14:52:42.500443'),(23,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"superadmin@gye.cl\" que no existe en el sistema. Posible intento de acceso no autorizado.',1,'login','2025-12-12 14:55:37.580507'),(24,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"test@example.com\" que no existe en el sistema. Posible intento de acceso no autorizado.',0,'login','2025-12-15 12:41:45.679526'),(25,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"test@example.com\" que no existe en el sistema. Posible intento de acceso no autorizado.',0,'login','2025-12-15 12:42:08.621025'),(26,'warning','⚠️ Intento de Login con Email Inexistente','Se intentó acceder con el email \"test@example.com\" que no existe en el sistema. Posible intento de acceso no autorizado.',0,'login','2025-12-15 12:42:15.472394');
/*!40000 ALTER TABLE `system_alerts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_config`
--

DROP TABLE IF EXISTS `system_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `system_config` (
  `key` varchar(255) NOT NULL,
  `value` text NOT NULL,
  `category` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `scope` enum('default','website','store') NOT NULL DEFAULT 'default',
  `scope_id` int(11) NOT NULL DEFAULT 0,
  `id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_ed17f2762365a93b4fbfed800f` (`key`,`scope`,`scope_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_config`
--

LOCK TABLES `system_config` WRITE;
/*!40000 ALTER TABLE `system_config` DISABLE KEYS */;
INSERT INTO `system_config` VALUES ('sales.tax.calculation_method','NETO_MAS_IVA','general',NULL,'default',0,'3f507753-79f4-490e-b1ed-07b5f7e21b7e'),('general.locale.timezone','America/Santiago','general',NULL,'default',0,'4f7ff9a2-db79-4070-9f6a-2626ea765370'),('general.country.default','CL','general',NULL,'default',0,'861ab26c-babc-4964-88a5-fc37d4dbe05b'),('system.maintenance_mode','false','system',NULL,'default',0,'88f22a6f-ddcf-429a-8a4d-a5a180fb6b03'),('FACTOR_AJUSTE_PRECIO_BASE','1.00','global','Factor multiplicador global aplicado al precio base de todas las cotizaciones de grúas torre.\nSe utiliza para ajustar precios por inflación, variación de mercado, UF, estrategia comercial\no pruebas internas del sistema.\n','default',0,'ed77ea8a-3ac6-445b-8052-aacd342377d9'),('sales.orders.send_email','true','general',NULL,'default',0,'fa6d1721-f743-49b5-b6a7-2c06d73ec24a');
/*!40000 ALTER TABLE `system_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tariff_rules`
--

DROP TABLE IF EXISTS `tariff_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tariff_rules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `type` enum('DURATION','SEASONAL','VOLUME') NOT NULL,
  `min_value` int(11) DEFAULT NULL,
  `max_value` int(11) DEFAULT NULL,
  `factor` decimal(5,2) NOT NULL,
  `active` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tariff_rules`
--

LOCK TABLES `tariff_rules` WRITE;
/*!40000 ALTER TABLE `tariff_rules` DISABLE KEYS */;
/*!40000 ALTER TABLE `tariff_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `typeorm_metadata`
--

DROP TABLE IF EXISTS `typeorm_metadata`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `typeorm_metadata` (
  `type` varchar(255) NOT NULL,
  `database` varchar(255) DEFAULT NULL,
  `schema` varchar(255) DEFAULT NULL,
  `table` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `value` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `typeorm_metadata`
--

LOCK TABLES `typeorm_metadata` WRITE;
/*!40000 ALTER TABLE `typeorm_metadata` DISABLE KEYS */;
/*!40000 ALTER TABLE `typeorm_metadata` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `password` varchar(255) NOT NULL,
  `foto_perfil` varchar(255) DEFAULT NULL,
  `rol` enum('administrador','moderador','usuario_estandar','comercial','oficina_tecnica','logistica','prevencion_riesgos','operadores_terreno','finanzas_contabilidad','facturacion') NOT NULL,
  `estado` enum('activo','inactivo') NOT NULL DEFAULT 'activo',
  `nombre` varchar(255) NOT NULL,
  `apellido` varchar(255) NOT NULL,
  `rut` varchar(255) NOT NULL,
  `ultimo_login` timestamp NULL DEFAULT NULL,
  `password_reset_token` varchar(255) DEFAULT NULL,
  `password_reset_expires` timestamp NULL DEFAULT NULL,
  `debe_cambiar_password` tinyint(4) NOT NULL DEFAULT 0,
  `es_password_temporal` tinyint(4) NOT NULL DEFAULT 0,
  `ultimo_cambio_password` timestamp NULL DEFAULT NULL,
  `intentos_fallidos` int(11) NOT NULL DEFAULT 0,
  `bloqueado_hasta` timestamp NULL DEFAULT NULL,
  `telefono` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `nombre_usuario` varchar(255) NOT NULL,
  `creado_en` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `actualizado_en` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_9e90b993976dcd8bdabf4e3159` (`rut`),
  UNIQUE KEY `IDX_446adfc18b35418aac32ae0b7b` (`email`),
  UNIQUE KEY `IDX_1a7a36f3dffef210b4c0ba5c6c` (`nombre_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'$2a$10$FWfvQuLTXzmUwwrI1fpEVOM8xmtBxPtvuoVyH6SsriAKzGmtTOvbC',NULL,'administrador','activo','Admin','Empresa','TEMP-RUT-1','2025-12-15 15:43:13',NULL,NULL,0,0,NULL,0,NULL,NULL,'admin@expertogruas.cl','user_renamed_1','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(2,'$2b$10$B7Sx2v8E8M6v4C6vNwFwuO2R6QemD3m7mNfLqf3rV6C8r8z9F5m9W',NULL,'administrador','activo','Admin','Gye','TEMP-RUT-2',NULL,NULL,NULL,0,0,NULL,0,NULL,NULL,'missing-email-2@tempid.com','user_renamed_2','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(4,'$2a$10$UuyZu59ScdkKwjGkvWDUgu2I3ofXuKrI2thmiEPDqcfN2JumBsUYW',NULL,'comercial','activo','Usuario','Comercial','TEMP-RUT-4',NULL,NULL,NULL,0,0,NULL,0,NULL,NULL,'missing-email-4@tempid.com','user_renamed_4','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(5,'$2a$10$LOHLm.V.8X5BVEj/s/9aP.Kk5/r3fR3q5WvPwN3LhW43/J4tFhs1S',NULL,'oficina_tecnica','activo','Usuario','Ot','TEMP-RUT-5',NULL,NULL,NULL,0,0,NULL,0,NULL,NULL,'missing-email-5@tempid.com','user_renamed_5','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(6,'$2a$10$GaKR6JcqwsU73rKFdaTKxu4V0.MUS19G6g2te9mVvY.7J1wwdlx3y',NULL,'logistica','activo','Usuario','Logistica','22786423-5',NULL,NULL,NULL,0,0,NULL,0,NULL,NULL,'missing-email-6@tempid.com','user_renamed_6','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(7,'$2a$10$Bm5.pVHlkjaPUcvjEV8Jyu2pRndHfD1Fq0f4TCGU7ceodWgwTawKO',NULL,'finanzas_contabilidad','activo','Usuario','Contabilidad','13572441-6',NULL,NULL,NULL,0,0,NULL,0,NULL,NULL,'missing-email-7@tempid.com','user_renamed_7','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(8,'$2a$10$yJQ4cEzD.BmA694JCM/AiOHkhSkooxH6YvPIQrOD2iUw4melqiCV2',NULL,'operadores_terreno','activo','user','terreno','17665023-5',NULL,NULL,NULL,0,0,NULL,0,NULL,NULL,'missing-email-8@tempid.com','user_renamed_8','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(10,'$2a$10$lyYVWlqCayEen2TW55eCtuedBKqnVKjv9/jUF1IeE5fagMVnjyaGS',NULL,'administrador','activo','Renato','Admin','22687180-3','2025-12-11 15:56:12',NULL,NULL,0,0,NULL,0,NULL,NULL,'missing-email-10@tempid.com','user_renamed_10','2025-12-16 10:30:10.715924','2025-12-16 10:30:10.905457'),(11,'$2a$10$vDUSwx7Y2zbJqxJCjDbF5ebirEDvD41655I3rm9WY7avH7KtidQy.',NULL,'administrador','activo','Super','Admin','22421432-5','2025-12-15 15:17:14',NULL,NULL,0,0,NULL,0,NULL,'','superadmin@gye.cl','','2025-12-16 10:30:10.715924','2025-12-16 11:00:49.446636');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary table structure for view `v_cotizaciones_resumen`
--

DROP TABLE IF EXISTS `v_cotizaciones_resumen`;
/*!50001 DROP VIEW IF EXISTS `v_cotizaciones_resumen`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_cotizaciones_resumen` AS SELECT
 1 AS `id`,
  1 AS `codigo`,
  1 AS `numero`,
  1 AS `fecha_emision`,
  1 AS `fecha_vigencia`,
  1 AS `estado`,
  1 AS `total`,
  1 AS `subtotal`,
  1 AS `iva`,
  1 AS `requiere_factura`,
  1 AS `etiqueta_interna`,
  1 AS `notas`,
  1 AS `cliente_id`,
  1 AS `cliente_rut`,
  1 AS `cliente_nombre`,
  1 AS `cliente_razon_social`,
  1 AS `cliente_email`,
  1 AS `cliente_telefono`,
  1 AS `creador_id`,
  1 AS `creador_nombre_completo`,
  1 AS `creador_nombre`,
  1 AS `creador_apellido`,
  1 AS `creador_email`,
  1 AS `creador_usuario`,
  1 AS `aprobador_id`,
  1 AS `aprobador_nombre_completo`,
  1 AS `aprobador_nombre`,
  1 AS `aprobador_apellido`,
  1 AS `aprobador_email`,
  1 AS `total_items`,
  1 AS `total_documentos`,
  1 AS `total_comentarios`,
  1 AS `dias_hasta_vencimiento`,
  1 AS `created_at`,
  1 AS `updated_at`,
  1 AS `deleted_at` */;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `v_cotizaciones_resumen`
--

/*!50001 DROP VIEW IF EXISTS `v_cotizaciones_resumen`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_cotizaciones_resumen` AS select `c`.`id` AS `id`,`c`.`codigo` AS `codigo`,`c`.`numero` AS `numero`,`c`.`fecha_emision` AS `fecha_emision`,`c`.`fecha_vigencia` AS `fecha_vigencia`,`c`.`estado` AS `estado`,`c`.`total` AS `total`,`c`.`subtotal` AS `subtotal`,`c`.`iva` AS `iva`,`c`.`requiere_factura` AS `requiere_factura`,`c`.`etiqueta_interna` AS `etiqueta_interna`,`c`.`notas` AS `notas`,`cl`.`id` AS `cliente_id`,`cl`.`rut` AS `cliente_rut`,`cl`.`nombre_fantasia` AS `cliente_nombre`,`cl`.`razon_social` AS `cliente_razon_social`,`cl`.`email` AS `cliente_email`,`cl`.`telefono` AS `cliente_telefono`,`u`.`id` AS `creador_id`,concat(`u`.`nombre`,' ',`u`.`apellido`) AS `creador_nombre_completo`,`u`.`nombre` AS `creador_nombre`,`u`.`apellido` AS `creador_apellido`,`u`.`email` AS `creador_email`,`u`.`nombre_usuario` AS `creador_usuario`,`ua`.`id` AS `aprobador_id`,concat(`ua`.`nombre`,' ',`ua`.`apellido`) AS `aprobador_nombre_completo`,`ua`.`nombre` AS `aprobador_nombre`,`ua`.`apellido` AS `aprobador_apellido`,`ua`.`email` AS `aprobador_email`,(select count(0) from `cotizacion_items` where `cotizacion_items`.`cotizacion_id` = `c`.`id`) AS `total_items`,(select count(0) from `cotizacion_documentos` where `cotizacion_documentos`.`cotizacion_id` = `c`.`id` and `cotizacion_documentos`.`deleted_at` is null) AS `total_documentos`,(select count(0) from `cotizacion_comentarios` where `cotizacion_comentarios`.`cotizacion_id` = `c`.`id` and `cotizacion_comentarios`.`deleted_at` is null) AS `total_comentarios`,to_days(`c`.`fecha_vigencia`) - to_days(curdate()) AS `dias_hasta_vencimiento`,`c`.`created_at` AS `created_at`,`c`.`updated_at` AS `updated_at`,`c`.`deleted_at` AS `deleted_at` from (((`cotizaciones` `c` left join `clientes` `cl` on(`c`.`cliente_id` = `cl`.`id`)) left join `usuarios` `u` on(`c`.`creado_por_id` = `u`.`id`)) left join `usuarios` `ua` on(`c`.`aprobado_por_id` = `ua`.`id`)) where `c`.`deleted_at` is null */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-16 14:28:18
