-- =====================================================
-- MÓDULO DE COTIZACIONES - ESQUEMA DE BASE DE DATOS
-- Sistema ERP Grúas
-- =====================================================

-- Extensión para UUID (si no está habilitada)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLA: cotizaciones
-- Descripción: Tabla principal de cotizaciones
-- =====================================================
CREATE TABLE cotizaciones (
    -- Identificadores
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero SERIAL UNIQUE NOT NULL,
    codigo VARCHAR(50) UNIQUE NOT NULL, -- COT-2025-0001
    
    -- Fechas
    fecha_emision DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_vigencia DATE NOT NULL,
    fecha_aprobacion TIMESTAMP NULL,
    
    -- Información financiera
    requiere_factura BOOLEAN NOT NULL DEFAULT false,
    porcentaje_utilidad DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (porcentaje_utilidad >= 0 AND porcentaje_utilidad <= 100),
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (subtotal >= 0),
    iva DECIMAL(5,2) NOT NULL DEFAULT 19.00 CHECK (iva >= 0),
    total DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (total >= 0),
    
    -- Información adicional
    notas TEXT NULL,
    etiqueta_interna VARCHAR(100) NULL,
    responsable_firma VARCHAR(255) NULL,
    terminos_condiciones TEXT NULL,
    
    -- Condiciones comerciales
    validez_dias INT DEFAULT 30,
    forma_pago TEXT NULL,
    plazo_entrega VARCHAR(200) NULL,
    garantia VARCHAR(200) NULL,
    condiciones_adicionales TEXT NULL,
    observaciones TEXT NULL,
    precios_bloqueados BOOLEAN DEFAULT FALSE,
    fecha_bloqueo_precios TIMESTAMP NULL,
    
    -- Estado de la cotización
    estado VARCHAR(20) NOT NULL DEFAULT 'borrador' CHECK (
        estado IN ('borrador', 'pendiente', 'revision', 'aprobada', 'rechazada', 'vencida', 'convertida')
    ),
    
    -- Relaciones
    cliente_id UUID NOT NULL,
    obra_id UUID NULL,
    creado_por_id UUID NOT NULL,
    aprobado_por_id UUID NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Constraints
    CONSTRAINT fk_cotizacion_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_cotizacion_obra FOREIGN KEY (obra_id) 
        REFERENCES proyectos(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_cotizacion_creador FOREIGN KEY (creado_por_id) 
        REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_cotizacion_aprobador FOREIGN KEY (aprobado_por_id) 
        REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT chk_fecha_vigencia CHECK (fecha_vigencia >= fecha_emision),
    CONSTRAINT chk_total_coherente CHECK (total >= subtotal)
);

-- Índices para optimización
CREATE INDEX idx_cotizaciones_codigo ON cotizaciones(codigo);
CREATE INDEX idx_cotizaciones_estado ON cotizaciones(estado);
CREATE INDEX idx_cotizaciones_cliente ON cotizaciones(cliente_id);
CREATE INDEX idx_cotizaciones_obra ON cotizaciones(obra_id);
CREATE INDEX idx_cotizaciones_fecha_emision ON cotizaciones(fecha_emision);
CREATE INDEX idx_cotizaciones_fecha_vigencia ON cotizaciones(fecha_vigencia);
CREATE INDEX idx_cotizaciones_creado_por ON cotizaciones(creado_por_id);
CREATE INDEX idx_cotizaciones_deleted_at ON cotizaciones(deleted_at) WHERE deleted_at IS NULL;

-- Comentarios
COMMENT ON TABLE cotizaciones IS 'Tabla principal de cotizaciones del sistema';
COMMENT ON COLUMN cotizaciones.numero IS 'Número autoincremental único de cotización';
COMMENT ON COLUMN cotizaciones.codigo IS 'Código alfanumérico único (ej: COT-2025-0001)';
COMMENT ON COLUMN cotizaciones.estado IS 'Estado actual del flujo de aprobación';
COMMENT ON COLUMN cotizaciones.porcentaje_utilidad IS 'Margen de utilidad aplicado (0-100%)';
COMMENT ON COLUMN cotizaciones.etiqueta_interna IS 'Etiqueta para clasificación interna';

-- =====================================================
-- TABLA: cotizacion_items
-- Descripción: Ítems/líneas de cada cotización
-- =====================================================
CREATE TABLE cotizacion_items (
    -- Identificadores
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cotizacion_id UUID NOT NULL,
    
    -- Orden y tipo
    orden INTEGER NOT NULL DEFAULT 1 CHECK (orden > 0),
    tipo VARCHAR(20) NOT NULL DEFAULT 'servicio' CHECK (
        tipo IN ('equipo', 'servicio', 'producto', 'mano_obra', 'otro')
    ),
    
    -- Referencia a equipo (si aplica)
    equipo_id UUID NULL,
    
    -- Descripción del ítem
    descripcion TEXT NOT NULL,
    especificaciones TEXT NULL,
    
    -- Cantidades y unidades
    unidad VARCHAR(50) NOT NULL, -- día, hora, unidad, m2, kg, etc.
    cantidad DECIMAL(10,2) NOT NULL CHECK (cantidad > 0),
    
    -- Precios
    precio_unitario DECIMAL(12,2) NOT NULL CHECK (precio_unitario > 0),
    descuento DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (descuento >= 0 AND descuento <= 100),
    subtotal DECIMAL(12,2) NOT NULL CHECK (subtotal >= 0),
    
    -- Información adicional
    notas TEXT NULL,
    incluye_iva BOOLEAN NOT NULL DEFAULT false,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_item_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_item_equipo FOREIGN KEY (equipo_id) 
        REFERENCES equipos(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT chk_subtotal_coherente CHECK (
        subtotal = ROUND((cantidad * precio_unitario * (1 - descuento/100)), 2)
    ),
    CONSTRAINT uq_cotizacion_orden UNIQUE (cotizacion_id, orden)
);

-- Índices
CREATE INDEX idx_items_cotizacion ON cotizacion_items(cotizacion_id);
CREATE INDEX idx_items_equipo ON cotizacion_items(equipo_id);
CREATE INDEX idx_items_tipo ON cotizacion_items(tipo);
CREATE INDEX idx_items_orden ON cotizacion_items(cotizacion_id, orden);

-- Comentarios
COMMENT ON TABLE cotizacion_items IS 'Ítems individuales de cada cotización';
COMMENT ON COLUMN cotizacion_items.orden IS 'Orden de presentación del ítem en la cotización';
COMMENT ON COLUMN cotizacion_items.tipo IS 'Tipo de ítem: equipo, servicio, producto, etc.';
COMMENT ON COLUMN cotizacion_items.subtotal IS 'Subtotal calculado: cantidad × precio × (1 - descuento%)';

-- =====================================================
-- TABLA: cotizacion_historial
-- Descripción: Historial de cambios y revisiones
-- =====================================================
CREATE TABLE cotizacion_historial (
    -- Identificadores
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cotizacion_id UUID NOT NULL,
    
    -- Tipo de acción
    accion VARCHAR(30) NOT NULL CHECK (
        accion IN (
            'creacion', 
            'modificacion', 
            'cambio_estado', 
            'aprobacion', 
            'rechazo', 
            'conversion',
            'comentario',
            'revision'
        )
    ),
    
    -- Estados (para cambios de estado)
    estado_anterior VARCHAR(20) NULL,
    estado_nuevo VARCHAR(20) NULL,
    
    -- Detalles del cambio
    titulo VARCHAR(255) NULL,
    descripcion TEXT NULL,
    comentario TEXT NULL,
    
    -- Campos modificados (JSON)
    campos_modificados JSONB NULL,
    
    -- Información del usuario
    realizado_por_id UUID NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    
    -- Auditoría
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_historial_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_historial_usuario FOREIGN KEY (realizado_por_id) 
        REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_estados_cambio CHECK (
        (accion = 'cambio_estado' AND estado_anterior IS NOT NULL AND estado_nuevo IS NOT NULL)
        OR (accion != 'cambio_estado')
    )
);

-- Índices
CREATE INDEX idx_historial_cotizacion ON cotizacion_historial(cotizacion_id);
CREATE INDEX idx_historial_fecha ON cotizacion_historial(fecha DESC);
CREATE INDEX idx_historial_accion ON cotizacion_historial(accion);
CREATE INDEX idx_historial_usuario ON cotizacion_historial(realizado_por_id);

-- Comentarios
COMMENT ON TABLE cotizacion_historial IS 'Registro completo de cambios, revisiones y comentarios';
COMMENT ON COLUMN cotizacion_historial.accion IS 'Tipo de acción realizada';
COMMENT ON COLUMN cotizacion_historial.campos_modificados IS 'JSON con campos modificados y sus valores anteriores/nuevos';

-- =====================================================
-- TABLA: cotizacion_comentarios
-- Descripción: Comentarios y notas sobre cotizaciones
-- =====================================================
CREATE TABLE cotizacion_comentarios (
    -- Identificadores
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cotizacion_id UUID NOT NULL,
    
    -- Comentario
    comentario TEXT NOT NULL,
    tipo VARCHAR(20) NOT NULL DEFAULT 'general' CHECK (
        tipo IN ('general', 'revision', 'aprobacion', 'rechazo', 'interno', 'cliente')
    ),
    
    -- Visibilidad
    es_interno BOOLEAN NOT NULL DEFAULT true,
    es_importante BOOLEAN NOT NULL DEFAULT false,
    
    -- Usuario
    autor_id UUID NOT NULL,
    
    -- Respuestas (threading)
    respuesta_a_id UUID NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Constraints
    CONSTRAINT fk_comentario_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_comentario_autor FOREIGN KEY (autor_id) 
        REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_comentario_respuesta FOREIGN KEY (respuesta_a_id) 
        REFERENCES cotizacion_comentarios(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Índices
CREATE INDEX idx_comentarios_cotizacion ON cotizacion_comentarios(cotizacion_id);
CREATE INDEX idx_comentarios_autor ON cotizacion_comentarios(autor_id);
CREATE INDEX idx_comentarios_tipo ON cotizacion_comentarios(tipo);
CREATE INDEX idx_comentarios_fecha ON cotizacion_comentarios(created_at DESC);
CREATE INDEX idx_comentarios_respuesta ON cotizacion_comentarios(respuesta_a_id);

-- Comentarios
COMMENT ON TABLE cotizacion_comentarios IS 'Comentarios y notas sobre cotizaciones';
COMMENT ON COLUMN cotizacion_comentarios.es_interno IS 'Si es true, solo visible para usuarios internos';
COMMENT ON COLUMN cotizacion_comentarios.respuesta_a_id IS 'ID del comentario al que responde (threading)';

-- =====================================================
-- TABLA: cotizacion_documentos
-- Descripción: Documentos adjuntos a cotizaciones
-- =====================================================
CREATE TABLE cotizacion_documentos (
    -- Identificadores
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cotizacion_id UUID NOT NULL,
    
    -- Información del archivo
    nombre_original VARCHAR(255) NOT NULL,
    nombre_almacenado VARCHAR(255) NOT NULL UNIQUE,
    extension VARCHAR(10) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    tamanio_bytes BIGINT NOT NULL CHECK (tamanio_bytes > 0),
    
    -- Ubicación
    ruta_almacenamiento TEXT NOT NULL,
    url_publica TEXT NULL,
    
    -- Tipo y categoría
    tipo_documento VARCHAR(30) NOT NULL DEFAULT 'adjunto' CHECK (
        tipo_documento IN (
            'adjunto', 
            'plano', 
            'especificacion', 
            'cotizacion_pdf', 
            'contrato', 
            'orden_compra',
            'otro'
        )
    ),
    
    -- Descripción
    descripcion TEXT NULL,
    
    -- Seguridad
    es_publico BOOLEAN NOT NULL DEFAULT false,
    requiere_autenticacion BOOLEAN NOT NULL DEFAULT true,
    
    -- Usuario que subió
    subido_por_id UUID NOT NULL,
    
    -- Metadata adicional
    metadata JSONB NULL,
    
    -- Auditoría
    fecha_subida TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Constraints
    CONSTRAINT fk_documento_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_documento_usuario FOREIGN KEY (subido_por_id) 
        REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_tamanio_maximo CHECK (tamanio_bytes <= 52428800) -- 50 MB máximo
);

-- Índices
CREATE INDEX idx_documentos_cotizacion ON cotizacion_documentos(cotizacion_id);
CREATE INDEX idx_documentos_tipo ON cotizacion_documentos(tipo_documento);
CREATE INDEX idx_documentos_usuario ON cotizacion_documentos(subido_por_id);
CREATE INDEX idx_documentos_fecha ON cotizacion_documentos(fecha_subida DESC);
CREATE INDEX idx_documentos_nombre ON cotizacion_documentos(nombre_almacenado);

-- Comentarios
COMMENT ON TABLE cotizacion_documentos IS 'Documentos y archivos adjuntos a cotizaciones';
COMMENT ON COLUMN cotizacion_documentos.nombre_almacenado IS 'Nombre único del archivo en el sistema de almacenamiento';
COMMENT ON COLUMN cotizacion_documentos.tamanio_bytes IS 'Tamaño del archivo en bytes (máximo 50 MB)';

-- =====================================================
-- TABLA: cotizacion_versiones
-- Descripción: Versionado de cotizaciones
-- =====================================================
CREATE TABLE cotizacion_versiones (
    -- Identificadores
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cotizacion_id UUID NOT NULL,
    
    -- Versión
    numero_version INTEGER NOT NULL CHECK (numero_version > 0),
    
    -- Snapshot completo de la cotización en JSON
    datos_cotizacion JSONB NOT NULL,
    items_cotizacion JSONB NOT NULL,
    
    -- Motivo de la versión
    motivo VARCHAR(255) NULL,
    descripcion_cambios TEXT NULL,
    
    -- Usuario que creó la versión
    creado_por_id UUID NOT NULL,
    
    -- Auditoría
    fecha_version TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_version_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_version_usuario FOREIGN KEY (creado_por_id) 
        REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT uq_cotizacion_version UNIQUE (cotizacion_id, numero_version)
);

-- Índices
CREATE INDEX idx_versiones_cotizacion ON cotizacion_versiones(cotizacion_id);
CREATE INDEX idx_versiones_numero ON cotizacion_versiones(cotizacion_id, numero_version DESC);
CREATE INDEX idx_versiones_fecha ON cotizacion_versiones(fecha_version DESC);

-- Comentarios
COMMENT ON TABLE cotizacion_versiones IS 'Versionado completo de cotizaciones para auditoría';
COMMENT ON COLUMN cotizacion_versiones.datos_cotizacion IS 'Snapshot JSON de la cotización en esta versión';
COMMENT ON COLUMN cotizacion_versiones.items_cotizacion IS 'Snapshot JSON de los ítems en esta versión';

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_cotizaciones_updated_at
    BEFORE UPDATE ON cotizaciones
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_cotizacion_items_updated_at
    BEFORE UPDATE ON cotizacion_items
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_cotizacion_comentarios_updated_at
    BEFORE UPDATE ON cotizacion_comentarios
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para generar código automático
CREATE OR REPLACE FUNCTION generar_codigo_cotizacion()
RETURNS TRIGGER AS $$
DECLARE
    anio INTEGER;
    contador INTEGER;
    nuevo_codigo VARCHAR(50);
BEGIN
    IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
        anio := EXTRACT(YEAR FROM CURRENT_DATE);
        
        SELECT COALESCE(MAX(numero), 0) + 1 INTO contador
        FROM cotizaciones
        WHERE EXTRACT(YEAR FROM fecha_emision) = anio;
        
        nuevo_codigo := 'COT-' || anio || '-' || LPAD(contador::TEXT, 4, '0');
        NEW.codigo := nuevo_codigo;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generar_codigo_cotizacion
    BEFORE INSERT ON cotizaciones
    FOR EACH ROW
    EXECUTE FUNCTION generar_codigo_cotizacion();

-- Trigger para calcular subtotal de ítems automáticamente
CREATE OR REPLACE FUNCTION calcular_subtotal_item()
RETURNS TRIGGER AS $$
BEGIN
    NEW.subtotal := ROUND(
        (NEW.cantidad * NEW.precio_unitario * (1 - NEW.descuento / 100)), 
        2
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calcular_subtotal_item
    BEFORE INSERT OR UPDATE ON cotizacion_items
    FOR EACH ROW
    EXECUTE FUNCTION calcular_subtotal_item();

-- Trigger para actualizar totales de cotización cuando cambian los ítems
CREATE OR REPLACE FUNCTION actualizar_totales_cotizacion()
RETURNS TRIGGER AS $$
DECLARE
    cot_id UUID;
    nuevo_subtotal DECIMAL(12,2);
    nuevo_total DECIMAL(12,2);
    porcentaje_iva DECIMAL(5,2);
BEGIN
    -- Determinar el ID de la cotización
    IF TG_OP = 'DELETE' THEN
        cot_id := OLD.cotizacion_id;
    ELSE
        cot_id := NEW.cotizacion_id;
    END IF;
    
    -- Calcular nuevo subtotal
    SELECT COALESCE(SUM(subtotal), 0) INTO nuevo_subtotal
    FROM cotizacion_items
    WHERE cotizacion_id = cot_id;
    
    -- Obtener porcentaje de IVA
    SELECT iva INTO porcentaje_iva
    FROM cotizaciones
    WHERE id = cot_id;
    
    -- Calcular total con IVA
    nuevo_total := ROUND(nuevo_subtotal * (1 + porcentaje_iva / 100), 2);
    
    -- Actualizar cotización
    UPDATE cotizaciones
    SET subtotal = nuevo_subtotal,
        total = nuevo_total,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = cot_id;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_actualizar_totales_insert
    AFTER INSERT ON cotizacion_items
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_totales_cotizacion();

CREATE TRIGGER trigger_actualizar_totales_update
    AFTER UPDATE ON cotizacion_items
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_totales_cotizacion();

CREATE TRIGGER trigger_actualizar_totales_delete
    AFTER DELETE ON cotizacion_items
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_totales_cotizacion();

-- Trigger para registrar cambios en historial automáticamente
CREATE OR REPLACE FUNCTION registrar_cambio_estado()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.estado IS DISTINCT FROM NEW.estado THEN
        INSERT INTO cotizacion_historial (
            cotizacion_id,
            accion,
            estado_anterior,
            estado_nuevo,
            realizado_por_id,
            fecha
        ) VALUES (
            NEW.id,
            'cambio_estado',
            OLD.estado,
            NEW.estado,
            NEW.creado_por_id, -- Idealmente debería venir del contexto de la aplicación
            CURRENT_TIMESTAMP
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_registrar_cambio_estado
    AFTER UPDATE ON cotizaciones
    FOR EACH ROW
    WHEN (OLD.estado IS DISTINCT FROM NEW.estado)
    EXECUTE FUNCTION registrar_cambio_estado();

-- =====================================================
-- VISTAS ÚTILES
-- =====================================================

-- Vista de cotizaciones con información resumida
CREATE OR REPLACE VIEW v_cotizaciones_resumen AS
SELECT 
    c.id,
    c.codigo,
    c.numero,
    c.fecha_emision,
    c.fecha_vigencia,
    c.estado,
    c.total,
    c.requiere_factura,
    c.etiqueta_interna,
    
    -- Información del cliente
    cl.id AS cliente_id,
    cl.nombre AS cliente_nombre,
    cl.rut AS cliente_rut,
    
    -- Información de la obra
    p.id AS obra_id,
    p.nombre AS obra_nombre,
    
    -- Información del creador
    u.id AS creador_id,
    u.nombre AS creador_nombre,
    u.email AS creador_email,
    
    -- Información del aprobador
    ua.id AS aprobador_id,
    ua.nombre AS aprobador_nombre,
    
    -- Contadores
    (SELECT COUNT(*) FROM cotizacion_items WHERE cotizacion_id = c.id) AS total_items,
    (SELECT COUNT(*) FROM cotizacion_documentos WHERE cotizacion_id = c.id AND deleted_at IS NULL) AS total_documentos,
    (SELECT COUNT(*) FROM cotizacion_comentarios WHERE cotizacion_id = c.id AND deleted_at IS NULL) AS total_comentarios,
    
    -- Días hasta vencimiento
    (c.fecha_vigencia - CURRENT_DATE) AS dias_hasta_vencimiento,
    
    -- Auditoría
    c.created_at,
    c.updated_at
FROM cotizaciones c
LEFT JOIN clientes cl ON c.cliente_id = cl.id
LEFT JOIN proyectos p ON c.obra_id = p.id
LEFT JOIN users u ON c.creado_por_id = u.id
LEFT JOIN users ua ON c.aprobado_por_id = ua.id
WHERE c.deleted_at IS NULL;

COMMENT ON VIEW v_cotizaciones_resumen IS 'Vista resumida de cotizaciones con información relacionada';

-- Vista de ítems con información completa
CREATE OR REPLACE VIEW v_cotizacion_items_detalle AS
SELECT 
    ci.id,
    ci.cotizacion_id,
    c.codigo AS cotizacion_codigo,
    ci.orden,
    ci.tipo,
    ci.descripcion,
    ci.unidad,
    ci.cantidad,
    ci.precio_unitario,
    ci.descuento,
    ci.subtotal,
    
    -- Información del equipo (si aplica)
    e.id AS equipo_id,
    e.nombre AS equipo_nombre,
    e.codigo AS equipo_codigo,
    
    ci.created_at,
    ci.updated_at
FROM cotizacion_items ci
INNER JOIN cotizaciones c ON ci.cotizacion_id = c.id
LEFT JOIN equipos e ON ci.equipo_id = e.id
ORDER BY ci.cotizacion_id, ci.orden;

COMMENT ON VIEW v_cotizacion_items_detalle IS 'Vista detallada de ítems de cotización';

-- =====================================================
-- DATOS INICIALES (OPCIONAL)
-- =====================================================

-- Insertar términos y condiciones por defecto
-- (Esto se puede hacer desde la aplicación)

-- =====================================================
-- PERMISOS (AJUSTAR SEGÚN TU CONFIGURACIÓN)
-- =====================================================

-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO app_user;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
