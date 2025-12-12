-- =====================================================
-- PRUEBA SIMPLIFICADA - Sin DEFAULT en fecha
-- =====================================================

CREATE TABLE cotizaciones_test2 (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    numero INT NOT NULL,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    
    -- Relaciones
    cliente_id INT(11) NOT NULL,
    creado_por_id INT(11) NOT NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    CONSTRAINT fk_test2_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_test2_creador FOREIGN KEY (creado_por_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Si funciona, limpia:
-- DROP TABLE cotizaciones_test2;
