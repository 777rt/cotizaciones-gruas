-- =====================================================
-- 📄 Tabla: activity_logs
-- 📍 Módulo: Observabilidad / Auditoría
-- 📝 Descripción: Sistema centralizado de logs. Registra auditoría de 
--    acciones de usuarios, logs de rendimiento y trazabilidad (Tracing).
-- =====================================================

CREATE TABLE IF NOT EXISTS `activity_logs` (
    -- Identificador único
    `id` int(11) NOT NULL AUTO_INCREMENT,
    
    -- Actor: Quién realizó la acción
    `usuario_id` int(11) DEFAULT NULL COMMENT 'Referencia al usuario (nulo si es acción del sistema o previo login)',
    `ip_address` varchar(255) DEFAULT NULL,
    `user_agent` text DEFAULT NULL,
    
    -- Qué ocurrió: Categorización de la acción
    `tipo_accion` enum('login','logout','crear','actualizar','eliminar','leer','cambio_rol','cambio_estado','reset_password','cambio_perfil','acceso_denegado','error') NOT NULL,
    `accion` varchar(255) NOT NULL,
    `modulo` enum('usuarios','clientes','equipos','cotizaciones','proyectos','notificaciones','autenticacion','sistema') NOT NULL,
    `severity` enum('emergency','alert','critical','error','warning','notice','info','debug') DEFAULT 'info',
    
    -- Contexto del recurso afectado
    `recurso_id` int(11) DEFAULT NULL COMMENT 'ID de la fila afectada en su respectiva tabla',
    `recurso_tipo` varchar(255) DEFAULT NULL COMMENT 'Nombre de la entidad/tabla (ej: Cliente, Cotización)',
    
    -- Detalles técnicos y Auditoría Diferencial
    `detalles` text DEFAULT NULL,
    `datos_anteriores` longtext DEFAULT NULL COMMENT 'JSON con el estado anterior del objeto',
    `datos_nuevos` longtext DEFAULT NULL COMMENT 'JSON con el estado actual post-cambio',
    `metadata` longtext DEFAULT NULL COMMENT 'Información extra en formato JSON',
    
    -- Resultado y Excepciones
    `exitoso` tinyint(4) DEFAULT 1 COMMENT '1: Éxito, 0: Fallo',
    `mensaje_error` text DEFAULT NULL,
    `status_code` int(11) DEFAULT NULL COMMENT 'Código de respuesta HTTP (200, 403, 500, etc.)',
    
    -- Tracing (Distribución de microservicios o monitoreo de red/servicios)
    `trace_id` varchar(36) DEFAULT NULL,
    `span_id` varchar(36) DEFAULT NULL,
    `parent_span_id` varchar(36) DEFAULT NULL,
    
    -- Rendimiento y HTTP
    `duration` int(11) DEFAULT NULL COMMENT 'Tiempo de respuesta en milisegundos',
    `method` varchar(10) DEFAULT NULL COMMENT 'Método HTTP (GET, POST, etc.)',
    `path` text DEFAULT NULL COMMENT 'Ruta URL solicitada',
    `metrics` longtext DEFAULT NULL COMMENT 'Métricas de rendimiento adicionales',
    `event_type` varchar(100) DEFAULT NULL,
    
    -- Contexto Específico: Cotizaciones (Denormalización para reportes rápidos)
    `quote_id` int(11) DEFAULT NULL,
    `quote_number` varchar(50) DEFAULT NULL,
    `quote_version` int(11) DEFAULT NULL,
    `quote_status` varchar(50) DEFAULT NULL,
    `quote_amount` decimal(15,2) DEFAULT NULL,
    `quote_currency` varchar(3) DEFAULT NULL,
    
    -- Contexto Específico: Tarifas
    `tariff_version_id` int(11) DEFAULT NULL,
    `tariff_code` varchar(50) DEFAULT NULL,
    `tariff_effective_date` date DEFAULT NULL,
    
    -- Contexto Específico: Clientes y Equipos
    `client_id` int(11) DEFAULT NULL,
    `client_rut` varchar(20) DEFAULT NULL,
    `client_name` varchar(255) DEFAULT NULL,
    `equipment_id` int(11) DEFAULT NULL,
    `equipment_code` varchar(50) DEFAULT NULL,
    `equipment_type` varchar(50) DEFAULT NULL,
    
    -- Marca de tiempo
    `fecha` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    
    PRIMARY KEY (`id`),
    -- Índices críticos para el Panel de Logs
    KEY `idx_logs_usuario` (`usuario_id`),
    KEY `idx_logs_fecha` (`fecha`),
    KEY `idx_logs_modulo` (`modulo`),
    KEY `idx_logs_tipo` (`tipo_accion`),
    KEY `idx_logs_quote` (`quote_id`),
    KEY `idx_logs_trace` (`trace_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
