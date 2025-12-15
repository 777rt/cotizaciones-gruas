-- Agregar campos de datos de facturación y legales a la tabla cotizaciones
-- Estos campos permiten especificar datos del proveedor, cliente (snapshot) y condiciones financieras detalladas

ALTER TABLE cotizaciones

-- Datos del Proveedor (Emisor) - Snapshot para la cotización
ADD COLUMN proveedor_razon_social VARCHAR(150) NULL COMMENT 'Razón social del proveedor',
ADD COLUMN proveedor_rut VARCHAR(20) NULL COMMENT 'RUT del proveedor',
ADD COLUMN proveedor_giro VARCHAR(100) NULL COMMENT 'Giro comercial del proveedor',
ADD COLUMN proveedor_direccion VARCHAR(255) NULL COMMENT 'Dirección fiscal del proveedor',
ADD COLUMN proveedor_telefono VARCHAR(50) NULL COMMENT 'Teléfono del proveedor',
ADD COLUMN proveedor_email VARCHAR(100) NULL COMMENT 'Email del proveedor',

-- Datos del Cliente (Receptor) - Snapshot al momento de cotizar
ADD COLUMN cliente_rut VARCHAR(20) NULL COMMENT 'RUT del cliente (snapshot)',
ADD COLUMN cliente_razon_social VARCHAR(150) NULL COMMENT 'Razón social del cliente (snapshot)',
ADD COLUMN cliente_giro VARCHAR(100) NULL COMMENT 'Giro del cliente (snapshot)',
ADD COLUMN cliente_direccion VARCHAR(255) NULL COMMENT 'Dirección del cliente (snapshot)',
ADD COLUMN cliente_contacto_nombre VARCHAR(150) NULL COMMENT 'Nombre contacto cliente (snapshot)',
ADD COLUMN cliente_contacto_email VARCHAR(100) NULL COMMENT 'Email contacto cliente (snapshot)',
ADD COLUMN cliente_contacto_fono VARCHAR(50) NULL COMMENT 'Teléfono contacto cliente (snapshot)',

-- Condiciones Comerciales y Facturación
ADD COLUMN valores_incluyen_iva BOOLEAN DEFAULT FALSE COMMENT 'Si los valores unitarios incluyen IVA',
ADD COLUMN cuenta_bancaria_datos TEXT NULL COMMENT 'Datos de cuenta bancaria para transferencias',
ADD COLUMN condiciones_pago_detalle TEXT NULL COMMENT 'Detalle extendido de condiciones de pago (anticipos, hitos, etc)',
ADD COLUMN orden_compra_cliente VARCHAR(100) NULL COMMENT 'Número de Orden de Compra del cliente (si aplica)',

-- Legales Adicionales
ADD COLUMN clausula_arbitraje TEXT NULL COMMENT 'Cláusula de arbitraje o resolución de conflictos',
ADD COLUMN clausula_fuerza_mayor TEXT NULL COMMENT 'Cláusula de fuerza mayor',
ADD COLUMN vigencia_texto VARCHAR(200) NULL COMMENT 'Texto explicativo de vigencia (ej: Válido por 30 días)';
