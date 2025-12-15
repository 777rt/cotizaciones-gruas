-- Agregar campos técnicos del equipo a la tabla cotizaciones
-- Estos campos permiten especificar las características técnicas del equipo cotizado

ALTER TABLE cotizaciones
ADD COLUMN tipo_grua VARCHAR(100) NULL COMMENT 'Tipo de grúa (ej: Grúa Torre, Grúa Móvil)',
ADD COLUMN modelo_grua VARCHAR(150) NULL COMMENT 'Modelo específico (ej: JASO JT-5013)',
ADD COLUMN capacidad_grua DECIMAL(10,2) NULL COMMENT 'Capacidad en toneladas',
ADD COLUMN altura_maxima DECIMAL(10,2) NULL COMMENT 'Altura máxima en metros',
ADD COLUMN alcance_maximo DECIMAL(10,2) NULL COMMENT 'Alcance máximo en metros',

-- Requerimientos de operación
ADD COLUMN alimentacion VARCHAR(100) NULL COMMENT 'Tipo de alimentación eléctrica (ej: 220/380V trifásico)',
ADD COLUMN tipo_combustible VARCHAR(50) NULL COMMENT 'Tipo de combustible (Diésel, Eléctrico, Híbrido)',
ADD COLUMN potencia_nominal DECIMAL(10,2) NULL COMMENT 'Potencia nominal en kW o HP',
ADD COLUMN espacio_montaje VARCHAR(200) NULL COMMENT 'Requerimientos de espacio (zapata, empotrada, etc)',
ADD COLUMN anio_fabricacion INT NULL COMMENT 'Año de fabricación del equipo',
ADD COLUMN antiguedad_equipo INT NULL COMMENT 'Antigüedad en años',

-- Implementos y certificaciones
ADD COLUMN implementos_adicionales TEXT NULL COMMENT 'Ejes, contrapesos, accesorios adicionales',
ADD COLUMN certificados_tecnicos TEXT NULL COMMENT 'Certificados técnicos que acompañan al equipo';
