-- =====================================================
-- MÓDULO DE PRECIOS - TABLAS ADICIONALES
-- Sistema ERP Grúas - Gestión de Precios
-- =====================================================

-- =====================================================
-- TABLA: equipos_precios
-- Descripción: Precios base de equipos (venta y renta)
-- =====================================================
CREATE TABLE equipos_precios (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT(11) NOT NULL,
    
    -- Tipo de tarifa
    tipo_tarifa ENUM('venta', 'renta_dia', 'renta_semana', 'renta_mes') NOT NULL,
    
    -- Precios
    precio_base DECIMAL(12,2) NOT NULL CHECK (precio_base > 0),
    precio_minimo DECIMAL(12,2) NULL CHECK (precio_minimo >= 0),
    
    -- Costos (para cálculo de margen)
    costo_operacional DECIMAL(12,2) NULL,
    costo_mantenimiento DECIMAL(12,2) NULL,
    
    -- Vigencia
    fecha_inicio DATE NOT NULL DEFAULT (CURRENT_DATE),
    fecha_fin DATE NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_precio_equipo FOREIGN KEY (equipo_id) 
        REFERENCES equipos(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_precio_creador FOREIGN KEY (creado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_equipo_tarifa (equipo_id, tipo_tarifa),
    INDEX idx_activo (activo),
    INDEX idx_vigencia (fecha_inicio, fecha_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: clientes_listas_precios
-- Descripción: Listas de precios personalizadas por cliente
-- =====================================================
CREATE TABLE clientes_listas_precios (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT(10) UNSIGNED NOT NULL,
    
    -- Información de la lista
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT NULL,
    
    -- Tipo de descuento/ajuste
    tipo_ajuste ENUM('porcentaje', 'monto_fijo', 'precio_especial') NOT NULL,
    
    -- Aplicación
    aplica_a ENUM('todos', 'categoria', 'equipo_especifico') NOT NULL DEFAULT 'todos',
    categoria_equipo VARCHAR(50) NULL,
    
    -- Descuento general (si aplica_a = 'todos')
    descuento_porcentaje DECIMAL(5,2) NULL CHECK (descuento_porcentaje >= 0 AND descuento_porcentaje <= 100),
    descuento_monto DECIMAL(12,2) NULL,
    
    -- Prioridad (si hay múltiples listas)
    prioridad INT NOT NULL DEFAULT 1,
    
    -- Vigencia
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_lista_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_lista_creador FOREIGN KEY (creado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_cliente (cliente_id),
    INDEX idx_activo (activo),
    INDEX idx_vigencia (fecha_inicio, fecha_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: clientes_precios_especificos
-- Descripción: Precios específicos por equipo para un cliente
-- =====================================================
CREATE TABLE clientes_precios_especificos (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    lista_precios_id INT(11) NOT NULL,
    equipo_id INT(11) NOT NULL,
    tipo_tarifa ENUM('venta', 'renta_dia', 'renta_semana', 'renta_mes') NOT NULL,
    
    -- Precio especial
    precio_especial DECIMAL(12,2) NOT NULL CHECK (precio_especial > 0),
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_precio_esp_lista FOREIGN KEY (lista_precios_id) 
        REFERENCES clientes_listas_precios(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_precio_esp_equipo FOREIGN KEY (equipo_id) 
        REFERENCES equipos(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT uq_lista_equipo_tarifa UNIQUE (lista_precios_id, equipo_id, tipo_tarifa),
    
    -- Índices
    INDEX idx_lista (lista_precios_id),
    INDEX idx_equipo (equipo_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- ACTUALIZACIÓN: cotizacion_items
-- Agregar campos de precios
-- =====================================================
ALTER TABLE cotizacion_items
ADD COLUMN tipo_tarifa ENUM('venta', 'renta_dia', 'renta_semana', 'renta_mes', 'servicio', 'otro') NULL AFTER tipo,
ADD COLUMN precio_base_original DECIMAL(12,2) NULL COMMENT 'Precio base del equipo al momento de cotizar' AFTER precio_unitario,
ADD COLUMN precio_lista_cliente DECIMAL(12,2) NULL COMMENT 'Precio según lista del cliente' AFTER precio_base_original,
ADD COLUMN precio_minimo DECIMAL(12,2) NULL COMMENT 'Precio mínimo negociable' AFTER precio_lista_cliente,
ADD COLUMN motivo_ajuste VARCHAR(255) NULL COMMENT 'Motivo de ajuste de precio' AFTER descuento,
ADD COLUMN margen_utilidad DECIMAL(5,2) NULL COMMENT 'Margen de utilidad calculado' AFTER motivo_ajuste,
ADD COLUMN precio_bloqueado BOOLEAN NOT NULL DEFAULT false COMMENT 'Si está bloqueado al aprobar cotización' AFTER margen_utilidad,
ADD COLUMN fecha_bloqueo TIMESTAMP NULL COMMENT 'Fecha en que se bloqueó el precio' AFTER precio_bloqueado;

-- Índice para búsquedas por tipo de tarifa
CREATE INDEX idx_items_tipo_tarifa ON cotizacion_items(tipo_tarifa);
CREATE INDEX idx_items_bloqueado ON cotizacion_items(precio_bloqueado);

-- =====================================================
-- ACTUALIZACIÓN: cotizaciones
-- Agregar campos de bloqueo de precios
-- =====================================================
ALTER TABLE cotizaciones
ADD COLUMN precios_bloqueados BOOLEAN NOT NULL DEFAULT false COMMENT 'Si los precios están bloqueados' AFTER total,
ADD COLUMN fecha_bloqueo_precios TIMESTAMP NULL COMMENT 'Fecha en que se bloquearon los precios' AFTER precios_bloqueados;

CREATE INDEX idx_cotizaciones_precios_bloqueados ON cotizaciones(precios_bloqueados);

-- =====================================================
-- DATOS DE EJEMPLO (OPCIONAL)
-- =====================================================

-- Ejemplo: Precios para una grúa torre
INSERT INTO equipos_precios (equipo_id, tipo_tarifa, precio_base, precio_minimo, costo_operacional, costo_mantenimiento, creado_por) VALUES
(1, 'venta', 50000000.00, 45000000.00, 30000000.00, 2000000.00, 1),
(1, 'renta_dia', 150000.00, 120000.00, 80000.00, 10000.00, 1),
(1, 'renta_semana', 900000.00, 750000.00, 500000.00, 50000.00, 1),
(1, 'renta_mes', 3000000.00, 2500000.00, 1800000.00, 150000.00, 1);

-- Ejemplo: Lista de precios VIP (15% descuento en todo)
INSERT INTO clientes_listas_precios (cliente_id, nombre, descripcion, tipo_ajuste, aplica_a, descuento_porcentaje, prioridad, fecha_inicio, creado_por) VALUES
(1, 'Lista VIP 2025', 'Descuento especial para clientes VIP', 'porcentaje', 'todos', 15.00, 1, '2025-01-01', 1);

-- Ejemplo: Precio especial para un equipo específico
INSERT INTO clientes_precios_especificos (lista_precios_id, equipo_id, tipo_tarifa, precio_especial) VALUES
(1, 1, 'renta_mes', 2500000.00); -- Precio especial para cliente VIP

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Ver tablas creadas
SHOW TABLES LIKE '%precio%';

-- Ver estructura de equipos_precios
DESCRIBE equipos_precios;

-- Ver estructura de clientes_listas_precios
DESCRIBE clientes_listas_precios;

-- Ver estructura actualizada de cotizacion_items
DESCRIBE cotizacion_items;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
