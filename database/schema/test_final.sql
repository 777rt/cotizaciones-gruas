-- =====================================================
-- PRUEBA FINAL - Con tipos de datos correctos
-- =====================================================

CREATE TABLE cotizaciones_test_final (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    numero INT NOT NULL,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    
    -- Relaciones (NOTA: cliente_id es UNSIGNED porque clientes.id es UNSIGNED)
    cliente_id INT(10) UNSIGNED NOT NULL,
    creado_por_id INT(11) NOT NULL,
    equipo_id INT(11) NULL,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    CONSTRAINT fk_test_final_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_test_final_creador FOREIGN KEY (creado_por_id) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_test_final_equipo FOREIGN KEY (equipo_id) 
        REFERENCES equipos(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Si esto funciona, verás: "Query OK, 0 rows affected"
-- Entonces puedes eliminar la tabla de prueba:
-- DROP TABLE cotizaciones_test_final;
