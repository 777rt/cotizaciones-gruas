-- Script de creación de tabla CLIENTES
-- Sistema de Cotizaciones de Grúas Torre
-- Fecha: 2025-12-03

-- Crear tabla clientes
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rut VARCHAR(12) UNIQUE NOT NULL COMMENT 'RUT sin puntos, con guion (ej: 12345678-9)',
    nombre_fantasia VARCHAR(150) NOT NULL COMMENT 'Nombre comercial del cliente',
    razon_social VARCHAR(150) NOT NULL COMMENT 'Razón social legal',
    giro VARCHAR(100) NULL COMMENT 'Actividad económica',
    email VARCHAR(150) NULL COMMENT 'Email corporativo',
    telefono VARCHAR(20) NULL COMMENT 'Teléfono principal',
    direccion VARCHAR(200) NULL COMMENT 'Dirección física',
    comuna VARCHAR(100) NULL COMMENT 'Comuna',
    ciudad VARCHAR(100) NULL COMMENT 'Ciudad',
    region VARCHAR(100) NULL COMMENT 'Región',
    contacto_nombre VARCHAR(100) NULL COMMENT 'Nombre del contacto principal',
    contacto_email VARCHAR(150) NULL COMMENT 'Email del contacto',
    contacto_telefono VARCHAR(20) NULL COMMENT 'Teléfono del contacto',
    estado ENUM('activo', 'inactivo', 'bloqueado') DEFAULT 'activo' NOT NULL COMMENT 'Estado del cliente',
    creado_por INT NULL COMMENT 'ID del usuario que creó el registro',
    actualizado_por INT NULL COMMENT 'ID del usuario que actualizó el registro',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Fecha de última actualización',
    
    -- Índices para mejorar rendimiento
    INDEX idx_rut (rut),
    INDEX idx_estado (estado),
    INDEX idx_created_at (created_at),
    INDEX idx_nombre_fantasia (nombre_fantasia),
    INDEX idx_razon_social (razon_social),
    
    -- Claves foráneas (asumiendo que la tabla usuarios existe)
    CONSTRAINT fk_clientes_creado_por FOREIGN KEY (creado_por) REFERENCES usuarios(id) ON DELETE SET NULL,
    CONSTRAINT fk_clientes_actualizado_por FOREIGN KEY (actualizado_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabla de clientes del sistema';

-- Datos de ejemplo (opcional - comentar si no se desea)
INSERT INTO clientes (rut, nombre_fantasia, razon_social, giro, email, telefono, direccion, region, ciudad, comuna, contacto_nombre, contacto_email, estado, creado_por) VALUES
('76123456-7', 'Constructora ABC', 'Constructora ABC SpA', 'Construcción de edificios', 'contacto@abc.cl', '+56912345678', 'Av. Providencia 1234', 'Región Metropolitana', 'Santiago', 'Providencia', 'Juan Pérez', 'juan@abc.cl', 'activo', 1),
('77234567-8', 'Inmobiliaria XYZ', 'Inmobiliaria XYZ Ltda', 'Desarrollo inmobiliario', 'info@xyz.cl', '+56987654321', 'Av. Apoquindo 5678', 'Región Metropolitana', 'Santiago', 'Las Condes', 'María González', 'maria@xyz.cl', 'activo', 1),
('78345678-9', 'Minera del Norte', 'Minera del Norte SA', 'Extracción de minerales', 'contacto@minera.cl', '+56955555555', 'Calle Minera 100', 'Región de Antofagasta', 'Antofagasta', 'Antofagasta', 'Pedro Soto', 'pedro@minera.cl', 'activo', 1);

-- Verificar creación
SELECT 'Tabla clientes creada exitosamente' AS status;
SELECT COUNT(*) AS total_clientes FROM clientes;
