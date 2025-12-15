ALTER TABLE cotizaciones ADD COLUMN requerimientos TEXT NULL AFTER cliente_contact_id;
-- Si cliente_contact_id no existe, busca una columna cercana o ponlo al final
-- Ajustando para seguridad, mejor al final o después de campos de cliente
ALTER TABLE cotizaciones ADD COLUMN requerimientos TEXT NULL;
