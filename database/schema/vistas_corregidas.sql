-- =====================================================
-- VISTAS CORREGIDAS - Ejecuta este archivo
-- =====================================================

-- Eliminar vistas anteriores si existen
DROP VIEW IF EXISTS v_cotizaciones_resumen;
DROP VIEW IF EXISTS v_cotizacion_items_detalle;

-- Vista de cotizaciones con información resumida
CREATE VIEW v_cotizaciones_resumen AS
SELECT 
    c.id,
    c.codigo,
    c.numero,
    c.fecha_emision,
    c.fecha_vigencia,
    c.estado,
    c.total,
    c.subtotal,
    c.iva,
    c.requiere_factura,
    c.etiqueta_interna,
    c.notas,
    
    -- Información del cliente
    cl.id AS cliente_id,
    cl.rut AS cliente_rut,
    cl.nombre_fantasia AS cliente_nombre,
    cl.razon_social AS cliente_razon_social,
    cl.email AS cliente_email,
    cl.telefono AS cliente_telefono,
    
    -- Información del creador
    u.id AS creador_id,
    CONCAT(u.nombre, ' ', u.apellido) AS creador_nombre_completo,
    u.nombre AS creador_nombre,
    u.apellido AS creador_apellido,
    u.email AS creador_email,
    u.nombre_usuario AS creador_usuario,
    
    -- Información del aprobador
    ua.id AS aprobador_id,
    CONCAT(ua.nombre, ' ', ua.apellido) AS aprobador_nombre_completo,
    ua.nombre AS aprobador_nombre,
    ua.apellido AS aprobador_apellido,
    ua.email AS aprobador_email,
    
    -- Contadores
    (SELECT COUNT(*) FROM cotizacion_items WHERE cotizacion_id = c.id) AS total_items,
    (SELECT COUNT(*) FROM cotizacion_documentos WHERE cotizacion_id = c.id AND deleted_at IS NULL) AS total_documentos,
    (SELECT COUNT(*) FROM cotizacion_comentarios WHERE cotizacion_id = c.id AND deleted_at IS NULL) AS total_comentarios,
    
    -- Días hasta vencimiento
    DATEDIFF(c.fecha_vigencia, CURRENT_DATE) AS dias_hasta_vencimiento,
    
    -- Auditoría
    c.created_at,
    c.updated_at,
    c.deleted_at
FROM cotizaciones c
LEFT JOIN clientes cl ON c.cliente_id = cl.id
LEFT JOIN usuarios u ON c.creado_por_id = u.id
LEFT JOIN usuarios ua ON c.aprobado_por_id = ua.id
WHERE c.deleted_at IS NULL;

-- Vista de ítems con información completa
CREATE VIEW v_cotizacion_items_detalle AS
SELECT 
    ci.id,
    ci.cotizacion_id,
    c.codigo AS cotizacion_codigo,
    c.numero AS cotizacion_numero,
    c.estado AS cotizacion_estado,
    ci.orden,
    ci.tipo,
    ci.descripcion,
    ci.especificaciones,
    ci.unidad,
    ci.cantidad,
    ci.precio_unitario,
    ci.descuento,
    ci.subtotal,
    ci.incluye_iva,
    ci.notas,
    
    -- Información del equipo (si aplica)
    e.id AS equipo_id,
    e.nombre AS equipo_nombre,
    e.tipo AS equipo_tipo,
    e.estado AS equipo_estado,
    e.altura_max AS equipo_altura_max,
    e.capacidad_max AS equipo_capacidad_max,
    
    -- Auditoría
    ci.created_at,
    ci.updated_at
FROM cotizacion_items ci
INNER JOIN cotizaciones c ON ci.cotizacion_id = c.id
LEFT JOIN equipos e ON ci.equipo_id = e.id
ORDER BY ci.cotizacion_id, ci.orden;

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Verificar que las vistas se crearon correctamente
SHOW FULL TABLES WHERE TABLE_TYPE LIKE 'VIEW';

-- Probar la vista de resumen
SELECT * FROM v_cotizaciones_resumen LIMIT 1;

-- Probar la vista de items
SELECT * FROM v_cotizacion_items_detalle LIMIT 1;
