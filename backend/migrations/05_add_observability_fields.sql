-- =====================================================
-- MIGRACIÓN: Arquitectura de Observabilidad
-- Fecha: 2025-12-19
-- Descripción: Agrega campos de trazabilidad distribuida,
--              severidad RFC 5424 y métricas de rendimiento
--              a la tabla activity_logs
-- =====================================================

-- Agregar campos de trazabilidad distribuida
ALTER TABLE activity_logs 
ADD COLUMN trace_id VARCHAR(36) NULL COMMENT 'Identificador único de transacción distribuida para correlación de eventos',
ADD COLUMN span_id VARCHAR(36) NULL COMMENT 'Identificador de operación específica dentro de la traza',
ADD COLUMN parent_span_id VARCHAR(36) NULL COMMENT 'Identificador del span padre para jerarquía de llamadas';

-- Agregar campo de severidad según RFC 5424
ALTER TABLE activity_logs 
ADD COLUMN severity ENUM(
    'emergency',  -- Sistema inutilizable
    'alert',      -- Acción inmediata requerida
    'critical',   -- Condiciones críticas
    'error',      -- Errores
    'warning',    -- Advertencias
    'notice',     -- Normal pero significativo
    'info',       -- Informativo
    'debug'       -- Depuración
) DEFAULT 'info' NULL COMMENT 'Nivel de severidad según RFC 5424';

-- Agregar campos de métricas de rendimiento
ALTER TABLE activity_logs 
ADD COLUMN duration INT NULL COMMENT 'Duración de la operación en milisegundos',
ADD COLUMN method VARCHAR(10) NULL COMMENT 'Método HTTP (GET, POST, PUT, DELETE, etc.)',
ADD COLUMN path TEXT NULL COMMENT 'Path del endpoint HTTP',
ADD COLUMN status_code INT NULL COMMENT 'Código de estado HTTP',
ADD COLUMN metrics JSON NULL COMMENT 'Métricas adicionales de rendimiento (cpuUsage, memoryUsage, etc.)';

-- =====================================================
-- CAMPOS DE NEGOCIO - LOGGING ESTRUCTURADO JSON
-- =====================================================

-- Tipo de evento de negocio estructurado
ALTER TABLE activity_logs 
ADD COLUMN event_type VARCHAR(100) NULL COMMENT 'Tipo de evento de negocio (QUOTE_CALC_REQUEST, TARIFF_SYNC_FAILURE, etc.)';

-- Campos de cotización
ALTER TABLE activity_logs 
ADD COLUMN quote_id INT NULL COMMENT 'ID de la cotización - CRÍTICO para trazabilidad financiera',
ADD COLUMN quote_number VARCHAR(50) NULL COMMENT 'Número de cotización (formato de negocio)',
ADD COLUMN quote_version INT NULL COMMENT 'Versión de la cotización',
ADD COLUMN quote_status VARCHAR(50) NULL COMMENT 'Estado de la cotización',
ADD COLUMN quote_amount DECIMAL(15,2) NULL COMMENT 'Monto total de la cotización',
ADD COLUMN quote_currency VARCHAR(3) NULL DEFAULT 'CLP' COMMENT 'Moneda de la cotización';

-- Campos de tarifa
ALTER TABLE activity_logs 
ADD COLUMN tariff_version_id INT NULL COMMENT 'ID de versión de tarifa - CRÍTICO para auditoría de cálculos',
ADD COLUMN tariff_code VARCHAR(50) NULL COMMENT 'Código de la tarifa aplicada',
ADD COLUMN tariff_effective_date DATE NULL COMMENT 'Fecha de vigencia de la tarifa';

-- Campos de cliente
ALTER TABLE activity_logs 
ADD COLUMN client_id INT NULL COMMENT 'ID del cliente',
ADD COLUMN client_rut VARCHAR(20) NULL COMMENT 'RUT del cliente - CRÍTICO para trazabilidad legal',
ADD COLUMN client_name VARCHAR(255) NULL COMMENT 'Nombre del cliente';

-- Campos de equipo
ALTER TABLE activity_logs 
ADD COLUMN equipment_id INT NULL COMMENT 'ID del equipo',
ADD COLUMN equipment_code VARCHAR(50) NULL COMMENT 'Código/serie del equipo',
ADD COLUMN equipment_type VARCHAR(50) NULL COMMENT 'Tipo de equipo';


-- Crear índices para optimizar búsquedas por trazabilidad
CREATE INDEX idx_activity_logs_trace_id ON activity_logs(trace_id);
CREATE INDEX idx_activity_logs_severity_fecha ON activity_logs(severity, fecha);

-- Índices para campos de negocio (búsquedas eficientes sin regex)
CREATE INDEX idx_activity_logs_event_type ON activity_logs(event_type);
CREATE INDEX idx_activity_logs_quote_id ON activity_logs(quote_id);
CREATE INDEX idx_activity_logs_tariff_version_id ON activity_logs(tariff_version_id);
CREATE INDEX idx_activity_logs_client_rut ON activity_logs(client_rut);
CREATE INDEX idx_activity_logs_equipment_code ON activity_logs(equipment_code);

-- Índice compuesto para búsquedas de cotización por fecha
CREATE INDEX idx_activity_logs_quote_fecha ON activity_logs(quote_id, fecha);

-- Índice compuesto para búsquedas de eventos por tipo y fecha
CREATE INDEX idx_activity_logs_event_fecha ON activity_logs(event_type, fecha);


-- Comentarios en la tabla
ALTER TABLE activity_logs COMMENT = 'Logs de actividad del sistema con soporte completo de observabilidad (Logs, Métricas, Trazas)';

-- =====================================================
-- VERIFICACIÓN DE LA MIGRACIÓN
-- =====================================================

-- Verificar que las columnas fueron creadas
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT,
    COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'activity_logs'
    AND COLUMN_NAME IN (
        'trace_id', 'span_id', 'parent_span_id', 'severity',
        'duration', 'method', 'path', 'status_code', 'metrics'
    )
ORDER BY ORDINAL_POSITION;

-- Verificar índices creados
SHOW INDEX FROM activity_logs 
WHERE Key_name IN ('idx_activity_logs_trace_id', 'idx_activity_logs_severity_fecha');

-- =====================================================
-- DATOS DE PRUEBA (OPCIONAL - SOLO DESARROLLO)
-- =====================================================

-- Ejemplo de log con trazabilidad completa
/*
INSERT INTO activity_logs (
    trace_id,
    span_id,
    parent_span_id,
    severity,
    usuario_id,
    tipo_accion,
    accion,
    modulo,
    detalles,
    duration,
    method,
    path,
    status_code,
    exitoso,
    ip_address,
    metadata
) VALUES (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',  -- trace_id
    'span-001',                               -- span_id
    NULL,                                     -- parent_span_id
    'info',                                   -- severity
    1,                                        -- usuario_id
    'crear',                                  -- tipo_accion
    'Cotización creada exitosamente',        -- accion
    'cotizaciones',                           -- modulo
    'Cotización #12345 creada para cliente ABC Corp', -- detalles
    234,                                      -- duration (ms)
    'POST',                                   -- method
    '/api/cotizaciones',                      -- path
    201,                                      -- status_code
    TRUE,                                     -- exitoso
    '192.168.1.100',                          -- ip_address
    JSON_OBJECT(
        'cotizacionId', 12345,
        'clienteId', 67,
        'montoTotal', 150000.50
    )                                         -- metadata
);
*/

-- =====================================================
-- ROLLBACK (EN CASO DE NECESITAR REVERTIR)
-- =====================================================

/*
-- Eliminar índices
DROP INDEX idx_activity_logs_trace_id ON activity_logs;
DROP INDEX idx_activity_logs_severity_fecha ON activity_logs;

-- Eliminar columnas
ALTER TABLE activity_logs 
DROP COLUMN trace_id,
DROP COLUMN span_id,
DROP COLUMN parent_span_id,
DROP COLUMN severity,
DROP COLUMN duration,
DROP COLUMN method,
DROP COLUMN path,
DROP COLUMN status_code,
DROP COLUMN metrics;
*/
