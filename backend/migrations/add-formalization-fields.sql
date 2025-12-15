-- Agregar campos de Formalización de la Cotización
-- Datos para aceptación del cliente, firma del proveedor y lugar de emisión

ALTER TABLE cotizaciones

-- Lugar de Emisión (para el pie de página: "Santiago, XX de XX de XXXX")
ADD COLUMN lugar_emision VARCHAR(100) DEFAULT 'Santiago' COMMENT 'Ciudad/Lugar de emisión del documento',

-- Datos Aceptación Cliente (Para registrar quien firmó/aceptó)
ADD COLUMN firma_cliente_nombre VARCHAR(150) NULL COMMENT 'Nombre de quien acepta por el cliente',
ADD COLUMN firma_cliente_cargo VARCHAR(100) NULL COMMENT 'Cargo de quien acepta por el cliente',
ADD COLUMN firma_cliente_fecha DATE NULL COMMENT 'Fecha de la firma/aceptación del cliente',
ADD COLUMN firma_cliente_rut VARCHAR(20) NULL COMMENT 'RUT de quien acepta por el cliente',
ADD COLUMN firma_cliente_comentario TEXT NULL COMMENT 'Comentarios adicionales al aceptar',

-- Datos Firma Proveedor (Grúas Torres)
ADD COLUMN firma_proveedor_nombre VARCHAR(150) NULL COMMENT 'Nombre del representante que firma',
ADD COLUMN firma_proveedor_cargo VARCHAR(100) NULL COMMENT 'Cargo del representante que firma',
ADD COLUMN firma_proveedor_imagen_url VARCHAR(255) NULL COMMENT 'URL de la imagen de firma o sello digital';
