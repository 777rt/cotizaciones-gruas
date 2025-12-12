-- =====================================================
-- SCRIPT DE PRUEBA - EJECUTA ESTO PRIMERO
-- =====================================================
-- Este script crea solo la tabla principal para probar
-- que las foreign keys funcionan correctamente

-- Crear tabla cotizaciones (solo para prueba)
CREATE TABLE cotizaciones_test (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    numero INT NOT NULL,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    fecha_emision DATE NOT NULL DEFAULT (CURRENT_DATE),
    fecha_vigencia DATE NOT NULL,
    
    -- Relaciones
    cliente_id INT(11) NOT NULL,
    creado_por_id INT(11) NOT NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    CONSTRAINT fk_test_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_test_creador FOREIGN KEY (creado_por_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Si esto funciona, verás el mensaje: "Query OK, 0 rows affected"
-- Si falla, verás un error que nos ayudará a identificar el problema

-- Para eliminar la tabla de prueba después:
-- DROP TABLE cotizaciones_test;
