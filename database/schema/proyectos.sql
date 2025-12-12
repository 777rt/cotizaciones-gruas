-- =====================================================
-- TABLA: proyectos (obras)
-- Descripción: Proyectos/Obras asociadas a clientes
-- =====================================================

CREATE TABLE IF NOT EXISTS proyectos (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    
    -- Relación con cliente
    cliente_id INT(10) UNSIGNED NOT NULL,
    
    -- Información del proyecto
    codigo VARCHAR(50) UNIQUE NOT NULL COMMENT 'OBRA-2025-0001',
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT NULL,
    
    -- Ubicación
    direccion TEXT NULL,
    comuna VARCHAR(100) NULL,
    ciudad VARCHAR(100) NULL,
    region VARCHAR(100) NULL,
    coordenadas_gps VARCHAR(100) NULL,
    
    -- Fechas
    fecha_inicio DATE NULL,
    fecha_fin_estimada DATE NULL,
    fecha_fin_real DATE NULL,
    
    -- Estado del proyecto
    estado ENUM(
        'cotizado',      -- Tiene cotización pero no aprobada
        'abierta',       -- Cotización aprobada, proyecto activo
        'en_ejecucion',  -- Equipos desplegados
        'suspendida',    -- Temporalmente detenida
        'finalizada',    -- Completada
        'cancelada'      -- Cancelada
    ) NOT NULL DEFAULT 'cotizado',
    
    -- Información financiera
    presupuesto_estimado DECIMAL(12,2) NULL,
    presupuesto_aprobado DECIMAL(12,2) NULL,
    
    -- Responsables
    responsable_cliente VARCHAR(200) NULL,
    responsable_interno INT(11) NULL,
    
    -- Metadata
    notas TEXT NULL,
    prioridad ENUM('baja', 'media', 'alta', 'urgente') DEFAULT 'media',
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    creado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_proyecto_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_responsable FOREIGN KEY (responsable_interno) 
        REFERENCES usuarios(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_creador FOREIGN KEY (creado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_proyecto_cliente (cliente_id),
    INDEX idx_proyecto_estado (estado),
    INDEX idx_proyecto_codigo (codigo),
    INDEX idx_proyecto_fechas (fecha_inicio, fecha_fin_estimada)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: proyecto_historial
-- Descripción: Historial de cambios en proyectos
-- =====================================================

CREATE TABLE IF NOT EXISTS proyecto_historial (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    proyecto_id INT(11) NOT NULL,
    
    -- Tipo de evento
    evento ENUM(
        'creacion',
        'cambio_estado',
        'cotizacion_asociada',
        'cotizacion_aprobada',
        'modificacion',
        'comentario'
    ) NOT NULL,
    
    -- Detalles del evento
    estado_anterior VARCHAR(50) NULL,
    estado_nuevo VARCHAR(50) NULL,
    descripcion TEXT NULL,
    
    -- Relación con cotización (si aplica)
    cotizacion_id INT(11) NULL,
    
    -- Usuario que realizó la acción
    realizado_por INT(11) NOT NULL,
    
    -- Auditoría
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_proyecto_hist_proyecto FOREIGN KEY (proyecto_id) 
        REFERENCES proyectos(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_hist_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_hist_usuario FOREIGN KEY (realizado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_proyecto_hist_proyecto (proyecto_id),
    INDEX idx_proyecto_hist_fecha (fecha DESC),
    INDEX idx_proyecto_hist_evento (evento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- COMENTARIOS
-- =====================================================

-- Tabla proyectos
ALTER TABLE proyectos COMMENT = 'Proyectos/Obras asociadas a clientes';

-- Tabla proyecto_historial
ALTER TABLE proyecto_historial COMMENT = 'Historial de cambios en proyectos';
