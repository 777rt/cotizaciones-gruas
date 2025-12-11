ALTER TABLE usuarios 
MODIFY COLUMN rol ENUM(
  'administrador', 
  'moderador', 
  'usuario_estandar', 
  'comercial', 
  'oficina_tecnica', 
  'logistica', 
  'prevencion_riesgos', 
  'operadores_terreno', 
  'finanzas_contabilidad', 
  'facturacion'
) NOT NULL;
