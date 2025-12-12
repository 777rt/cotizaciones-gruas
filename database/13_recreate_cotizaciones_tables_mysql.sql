USE cotizaciones_gruas;

-- Desactivar verificación de claves foráneas temporalmente para permitir drops
SET FOREIGN_KEY_CHECKS = 0;

-- Eliminar tablas existentes si existen
DROP TABLE IF EXISTS cotizacion_versiones;
DROP TABLE IF EXISTS cotizacion_documentos;
DROP TABLE IF EXISTS cotizacion_comentarios;
DROP TABLE IF EXISTS cotizacion_historial;
DROP TABLE IF EXISTS cotizacion_items;
DROP TABLE IF EXISTS cotizaciones;

-- 1. Tabla cotizaciones
-- Se usa INT para IDs y claves foráneas para compatibilidad con el resto del sistema (MySQL)
CREATE TABLE cotizaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Identificadores únicos
    codigo VARCHAR(50) UNIQUE NOT NULL,
    numero INT UNIQUE NOT NULL,
    
    -- Relaciones (Claves Foráneas)
    cliente_id INT NOT NULL,
    obra_id INT NULL,         -- Se mantiene como ID, FK pendiente de confirmar tabla destino (proyectos/obras)
    creado_por_id INT NOT NULL,
    aprobado_por_id INT NULL,
    
    -- Información de Contacto y Sitio
    direccion_obra TEXT NULL,
    contacto_nombre VARCHAR(200) NULL,
    contacto_fono VARCHAR(50) NULL,
    contacto_email VARCHAR(100) NULL,
    
    -- Fechas Importantes
    fecha_emision DATE NOT NULL,
    fecha_vigencia DATE NOT NULL,
    fecha_aprobacion TIMESTAMP NULL,
    
    -- Estado y Flujo
    estado ENUM('borrador', 'pendiente', 'revision', 'aprobada', 'rechazada', 'convertida', 'vencida') DEFAULT 'borrador',
    
    -- Valores Monetarios
    subtotal DECIMAL(12,2) DEFAULT 0,
    total DECIMAL(12,2) DEFAULT 0,
    iva DECIMAL(5,2) DEFAULT 19,
    requiere_factura BOOLEAN DEFAULT TRUE,
    
    -- Configuración de Precios
    precios_bloqueados BOOLEAN DEFAULT FALSE,
    fecha_bloqueo_precios TIMESTAMP NULL,
    tiempo_estimado_arriendo VARCHAR(100) NULL,
    
    -- Términos Comerciales
    validez_dias INT DEFAULT 30,
    forma_pago TEXT NULL,
    plazo_entrega VARCHAR(200) NULL,
    garantia VARCHAR(200) NULL,
    condiciones_adicionales TEXT NULL,
    observaciones TEXT NULL,
    
    -- Metadata (Agregados recientemente)
    etiqueta_interna VARCHAR(100) NULL,
    responsable_firma VARCHAR(200) NULL,
    notas TEXT NULL,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Índices
    INDEX idx_cot_cliente (cliente_id),
    INDEX idx_cot_creador (creado_por_id),
    INDEX idx_cot_estado (estado),
    INDEX idx_cot_codigo (codigo),
    
    -- Constraints
    CONSTRAINT fk_cotizaciones_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    CONSTRAINT fk_cotizaciones_creador FOREIGN KEY (creado_por_id) REFERENCES usuarios(id),
    CONSTRAINT fk_cotizaciones_aprobador FOREIGN KEY (aprobado_por_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabla cotizacion_items
CREATE TABLE cotizacion_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT NOT NULL,
    
    orden INT NOT NULL DEFAULT 1,
    tipo ENUM('equipo', 'servicio', 'producto', 'mano_obra', 'otro') DEFAULT 'servicio',
    
    equipo_id INT NULL, 
    
    descripcion TEXT NOT NULL,
    especificaciones TEXT NULL,
    
    unidad VARCHAR(50) NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(12,2) NOT NULL,
    descuento DECIMAL(5,2) DEFAULT 0,
    subtotal DECIMAL(12,2) NOT NULL,
    
    notas TEXT NULL,
    incluye_iva BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_items_cotizacion (cotizacion_id),
    
    CONSTRAINT fk_items_cotizacion FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id) ON DELETE CASCADE
    -- CONSTRAINT fk_items_equipo FOREIGN KEY (equipo_id) REFERENCES equipos(id) -- Descomentar si tabla equipos existe y usa INT ID
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabla cotizacion_historial
CREATE TABLE cotizacion_historial (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT NOT NULL,
    
    accion VARCHAR(50) NOT NULL,
    estado_anterior VARCHAR(50) NULL,
    estado_nuevo VARCHAR(50) NULL,
    
    titulo VARCHAR(255) NULL,
    descripcion TEXT NULL,
    comentario TEXT NULL,
    
    campos_modificados JSON NULL,
    
    realizado_por_id INT NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_historial_cotizacion (cotizacion_id),
    
    CONSTRAINT fk_historial_cotizacion FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id) ON DELETE CASCADE,
    CONSTRAINT fk_historial_usuario FOREIGN KEY (realizado_por_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabla cotizacion_comentarios
CREATE TABLE cotizacion_comentarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT NOT NULL,
    comentario TEXT NOT NULL,
    tipo VARCHAR(50) DEFAULT 'general',
    es_interno BOOLEAN DEFAULT TRUE,
    es_importante BOOLEAN DEFAULT FALSE,
    autor_id INT NOT NULL,
    respuesta_a_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    INDEX idx_comentarios_cotizacion (cotizacion_id),
    
    CONSTRAINT fk_comentarios_cotizacion FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id) ON DELETE CASCADE,
    CONSTRAINT fk_comentarios_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reactivar verificación de claves foráneas
SET FOREIGN_KEY_CHECKS = 1;

-- Confirmación
SELECT 'Tablas de cotizaciones recreadas correctamente para MySQL' as status;
