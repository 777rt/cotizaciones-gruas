-- =====================================================
-- MÓDULO DE COTIZACIONES - ESQUEMA DE BASE DE DATOS
-- Sistema ERP Grúas - VERSIÓN MARIADB CON INT
-- =====================================================

-- =====================================================
-- TABLA: cotizaciones
-- Descripción: Tabla principal de cotizaciones
-- =====================================================
CREATE TABLE cotizaciones (
    -- Identificadores
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    numero INT NOT NULL,
    codigo VARCHAR(50) UNIQUE NOT NULL, -- COT-2025-0001
    
    -- Fechas
    fecha_emision DATE NOT NULL DEFAULT (CURRENT_DATE),
    fecha_vigencia DATE NOT NULL,
    fecha_aprobacion DATETIME NULL,
    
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
    
    -- Estado de la cotización
    estado VARCHAR(20) NOT NULL DEFAULT 'borrador' CHECK (
        estado IN ('borrador', 'pendiente', 'revision', 'aprobada', 'rechazada', 'vencida', 'convertida')
    ),
    
    -- Relaciones
    cliente_id INT(10) UNSIGNED NOT NULL,
    obra_id INT(11) NULL,
    creado_por_id INT(11) NOT NULL,
    aprobado_por_id INT(11) NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Constraints
    CONSTRAINT fk_cotizacion_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    -- NOTA: obra_id sin foreign key porque la tabla proyectos no existe aún
    -- Descomentar cuando se cree la tabla proyectos:
    -- CONSTRAINT fk_cotizacion_obra FOREIGN KEY (obra_id) 
    --     REFERENCES proyectos(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_cotizacion_creador FOREIGN KEY (creado_por_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_cotizacion_aprobador FOREIGN KEY (aprobado_por_id) 
        REFERENCES usuarios(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT chk_fecha_vigencia CHECK (fecha_vigencia >= fecha_emision),
    CONSTRAINT chk_total_coherente CHECK (total >= subtotal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices para optimización
CREATE INDEX idx_cotizaciones_codigo ON cotizaciones(codigo);
CREATE INDEX idx_cotizaciones_numero ON cotizaciones(numero);
CREATE INDEX idx_cotizaciones_estado ON cotizaciones(estado);
CREATE INDEX idx_cotizaciones_cliente ON cotizaciones(cliente_id);
CREATE INDEX idx_cotizaciones_obra ON cotizaciones(obra_id);
CREATE INDEX idx_cotizaciones_fecha_emision ON cotizaciones(fecha_emision);
CREATE INDEX idx_cotizaciones_fecha_vigencia ON cotizaciones(fecha_vigencia);
CREATE INDEX idx_cotizaciones_creado_por ON cotizaciones(creado_por_id);
CREATE INDEX idx_cotizaciones_deleted_at ON cotizaciones(deleted_at);

-- =====================================================
-- TABLA: cotizacion_items
-- Descripción: Ítems/líneas de cada cotización
-- =====================================================
CREATE TABLE cotizacion_items (
    -- Identificadores
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT(11) NOT NULL,
    
    -- Orden y tipo
    orden INT NOT NULL DEFAULT 1 CHECK (orden > 0),
    tipo VARCHAR(20) NOT NULL DEFAULT 'servicio' CHECK (
        tipo IN ('equipo', 'servicio', 'producto', 'mano_obra', 'otro')
    ),
    
    -- Referencia a equipo (si aplica)
    equipo_id INT(11) NULL,
    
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
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_item_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_item_equipo FOREIGN KEY (equipo_id) 
        REFERENCES equipos(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT uq_cotizacion_orden UNIQUE (cotizacion_id, orden)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices
CREATE INDEX idx_items_cotizacion ON cotizacion_items(cotizacion_id);
CREATE INDEX idx_items_equipo ON cotizacion_items(equipo_id);
CREATE INDEX idx_items_tipo ON cotizacion_items(tipo);
CREATE INDEX idx_items_orden ON cotizacion_items(cotizacion_id, orden);

-- =====================================================
-- TABLA: cotizacion_historial
-- Descripción: Historial de cambios y revisiones
-- =====================================================
CREATE TABLE cotizacion_historial (
    -- Identificadores
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT(11) NOT NULL,
    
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
    campos_modificados JSON NULL,
    
    -- Información del usuario
    realizado_por_id INT(11) NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    
    -- Auditoría
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_historial_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_historial_usuario FOREIGN KEY (realizado_por_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices
CREATE INDEX idx_historial_cotizacion ON cotizacion_historial(cotizacion_id);
CREATE INDEX idx_historial_fecha ON cotizacion_historial(fecha DESC);
CREATE INDEX idx_historial_accion ON cotizacion_historial(accion);
CREATE INDEX idx_historial_usuario ON cotizacion_historial(realizado_por_id);

-- =====================================================
-- TABLA: cotizacion_comentarios
-- Descripción: Comentarios y notas sobre cotizaciones
-- =====================================================
CREATE TABLE cotizacion_comentarios (
    -- Identificadores
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT(11) NOT NULL,
    
    -- Comentario
    comentario TEXT NOT NULL,
    tipo VARCHAR(20) NOT NULL DEFAULT 'general' CHECK (
        tipo IN ('general', 'revision', 'aprobacion', 'rechazo', 'interno', 'cliente')
    ),
    
    -- Visibilidad
    es_interno BOOLEAN NOT NULL DEFAULT true,
    es_importante BOOLEAN NOT NULL DEFAULT false,
    
    -- Usuario
    autor_id INT(11) NOT NULL,
    
    -- Respuestas (threading)
    respuesta_a_id INT(11) NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Constraints
    CONSTRAINT fk_comentario_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_comentario_autor FOREIGN KEY (autor_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_comentario_respuesta FOREIGN KEY (respuesta_a_id) 
        REFERENCES cotizacion_comentarios(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices
CREATE INDEX idx_comentarios_cotizacion ON cotizacion_comentarios(cotizacion_id);
CREATE INDEX idx_comentarios_autor ON cotizacion_comentarios(autor_id);
CREATE INDEX idx_comentarios_tipo ON cotizacion_comentarios(tipo);
CREATE INDEX idx_comentarios_fecha ON cotizacion_comentarios(created_at DESC);
CREATE INDEX idx_comentarios_respuesta ON cotizacion_comentarios(respuesta_a_id);

-- =====================================================
-- TABLA: cotizacion_documentos
-- Descripción: Documentos adjuntos a cotizaciones
-- =====================================================
CREATE TABLE cotizacion_documentos (
    -- Identificadores
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT(11) NOT NULL,
    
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
    subido_por_id INT(11) NOT NULL,
    
    -- Metadata adicional
    metadata JSON NULL,
    
    -- Auditoría
    fecha_subida TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Constraints
    CONSTRAINT fk_documento_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_documento_usuario FOREIGN KEY (subido_por_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_tamanio_maximo CHECK (tamanio_bytes <= 52428800) -- 50 MB máximo
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices
CREATE INDEX idx_documentos_cotizacion ON cotizacion_documentos(cotizacion_id);
CREATE INDEX idx_documentos_tipo ON cotizacion_documentos(tipo_documento);
CREATE INDEX idx_documentos_usuario ON cotizacion_documentos(subido_por_id);
CREATE INDEX idx_documentos_fecha ON cotizacion_documentos(fecha_subida DESC);
CREATE INDEX idx_documentos_nombre ON cotizacion_documentos(nombre_almacenado);

-- =====================================================
-- TABLA: cotizacion_versiones
-- Descripción: Versionado de cotizaciones
-- =====================================================
CREATE TABLE cotizacion_versiones (
    -- Identificadores
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT(11) NOT NULL,
    
    -- Versión
    numero_version INT NOT NULL CHECK (numero_version > 0),
    
    -- Snapshot completo de la cotización en JSON
    datos_cotizacion JSON NOT NULL,
    items_cotizacion JSON NOT NULL,
    
    -- Motivo de la versión
    motivo VARCHAR(255) NULL,
    descripcion_cambios TEXT NULL,
    
    -- Usuario que creó la versión
    creado_por_id INT(11) NOT NULL,
    
    -- Auditoría
    fecha_version TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_version_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_version_usuario FOREIGN KEY (creado_por_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT uq_cotizacion_version UNIQUE (cotizacion_id, numero_version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices
CREATE INDEX idx_versiones_cotizacion ON cotizacion_versiones(cotizacion_id);
CREATE INDEX idx_versiones_numero ON cotizacion_versiones(cotizacion_id, numero_version DESC);
CREATE INDEX idx_versiones_fecha ON cotizacion_versiones(fecha_version DESC);

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger para calcular subtotal de ítems automáticamente
DELIMITER $$
CREATE TRIGGER trigger_calcular_subtotal_item_insert
BEFORE INSERT ON cotizacion_items
FOR EACH ROW
BEGIN
    SET NEW.subtotal = ROUND(
        (NEW.cantidad * NEW.precio_unitario * (1 - NEW.descuento / 100)), 
        2
    );
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER trigger_calcular_subtotal_item_update
BEFORE UPDATE ON cotizacion_items
FOR EACH ROW
BEGIN
    SET NEW.subtotal = ROUND(
        (NEW.cantidad * NEW.precio_unitario * (1 - NEW.descuento / 100)), 
        2
    );
END$$
DELIMITER ;

-- Trigger para actualizar totales de cotización cuando cambian los ítems
DELIMITER $$
CREATE TRIGGER trigger_actualizar_totales_insert
AFTER INSERT ON cotizacion_items
FOR EACH ROW
BEGIN
    DECLARE nuevo_subtotal DECIMAL(12,2);
    DECLARE porcentaje_iva DECIMAL(5,2);
    DECLARE nuevo_total DECIMAL(12,2);
    
    -- Calcular nuevo subtotal
    SELECT COALESCE(SUM(subtotal), 0) INTO nuevo_subtotal
    FROM cotizacion_items
    WHERE cotizacion_id = NEW.cotizacion_id;
    
    -- Obtener porcentaje de IVA
    SELECT iva INTO porcentaje_iva
    FROM cotizaciones
    WHERE id = NEW.cotizacion_id;
    
    -- Calcular total con IVA
    SET nuevo_total = ROUND(nuevo_subtotal * (1 + porcentaje_iva / 100), 2);
    
    -- Actualizar cotización
    UPDATE cotizaciones
    SET subtotal = nuevo_subtotal,
        total = nuevo_total
    WHERE id = NEW.cotizacion_id;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER trigger_actualizar_totales_update
AFTER UPDATE ON cotizacion_items
FOR EACH ROW
BEGIN
    DECLARE nuevo_subtotal DECIMAL(12,2);
    DECLARE porcentaje_iva DECIMAL(5,2);
    DECLARE nuevo_total DECIMAL(12,2);
    
    -- Calcular nuevo subtotal
    SELECT COALESCE(SUM(subtotal), 0) INTO nuevo_subtotal
    FROM cotizacion_items
    WHERE cotizacion_id = NEW.cotizacion_id;
    
    -- Obtener porcentaje de IVA
    SELECT iva INTO porcentaje_iva
    FROM cotizaciones
    WHERE id = NEW.cotizacion_id;
    
    -- Calcular total con IVA
    SET nuevo_total = ROUND(nuevo_subtotal * (1 + porcentaje_iva / 100), 2);
    
    -- Actualizar cotización
    UPDATE cotizaciones
    SET subtotal = nuevo_subtotal,
        total = nuevo_total
    WHERE id = NEW.cotizacion_id;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER trigger_actualizar_totales_delete
AFTER DELETE ON cotizacion_items
FOR EACH ROW
BEGIN
    DECLARE nuevo_subtotal DECIMAL(12,2);
    DECLARE porcentaje_iva DECIMAL(5,2);
    DECLARE nuevo_total DECIMAL(12,2);
    
    -- Calcular nuevo subtotal
    SELECT COALESCE(SUM(subtotal), 0) INTO nuevo_subtotal
    FROM cotizacion_items
    WHERE cotizacion_id = OLD.cotizacion_id;
    
    -- Obtener porcentaje de IVA
    SELECT iva INTO porcentaje_iva
    FROM cotizaciones
    WHERE id = OLD.cotizacion_id;
    
    -- Calcular total con IVA
    SET nuevo_total = ROUND(nuevo_subtotal * (1 + porcentaje_iva / 100), 2);
    
    -- Actualizar cotización
    UPDATE cotizaciones
    SET subtotal = nuevo_subtotal,
        total = nuevo_total
    WHERE id = OLD.cotizacion_id;
END$$
DELIMITER ;

-- Trigger para registrar cambios de estado en historial
DELIMITER $$
CREATE TRIGGER trigger_registrar_cambio_estado
AFTER UPDATE ON cotizaciones
FOR EACH ROW
BEGIN
    IF OLD.estado != NEW.estado THEN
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
            NEW.creado_por_id,
            CURRENT_TIMESTAMP
        );
    END IF;
END$$
DELIMITER ;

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
    
    -- Información de la obra (comentado porque proyectos no existe)
    -- p.id AS obra_id,
    -- p.nombre AS obra_nombre,
    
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
    DATEDIFF(c.fecha_vigencia, CURRENT_DATE) AS dias_hasta_vencimiento,
    
    -- Auditoría
    c.created_at,
    c.updated_at
FROM cotizaciones c
LEFT JOIN clientes cl ON c.cliente_id = cl.id
-- LEFT JOIN proyectos p ON c.obra_id = p.id  -- Comentado: tabla proyectos no existe
LEFT JOIN usuarios u ON c.creado_por_id = u.id
LEFT JOIN usuarios ua ON c.aprobado_por_id = ua.id
WHERE c.deleted_at IS NULL;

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
    e.tipo AS equipo_tipo,
    
    ci.created_at,
    ci.updated_at
FROM cotizacion_items ci
INNER JOIN cotizaciones c ON ci.cotizacion_id = c.id
LEFT JOIN equipos e ON ci.equipo_id = e.id
ORDER BY ci.cotizacion_id, ci.orden;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
