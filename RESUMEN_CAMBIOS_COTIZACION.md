# Implementación Completa: Formulario de Cotizaciones Detallado

Se ha completado la expansión del módulo de cotizaciones agregando tres grandes secciones de información para cumplir con los requerimientos de detalle técnico, logístico y de costos.

## 1. Especificaciones Técnicas del Equipo
*Permite describir técnicamente el equipo cotizado.*

- **Datos Básicos**: Tipo de grúa, Modelo, Capacidad (ton), Altura Máxima (m), Alcance Máximo (m).
- **Datos Operativos**: Alimentación eléctrica, Tipo de combustible, Potencia nominal (kW), Espacio de montaje, Año fab., Antigüedad.
- **Detalles Adicionales**: Implementos incluidos y certificados técnicos.

## 2. Información Logística y Operativa
*Detalla los servicios asociados al arriendo.*

- **Transporte**: Costo, Plazo, Detalle por tramo, Recargos fin de semana, Transporte de regreso.
- **Montaje/Desmontaje**: Costos separados, Tiempo estimado, Altura base incluida, Recargos por altura extra y fin de semana, Viáticos.
- **Operador**: Inclusión de operador, Tarifas diarias/mensuales, Horas extras (L-V y Finde), Observaciones.
- **Suministros**: Inclusión de combustible y energía, Observaciones de responsabilidad.

## 3. Desglose de Costos y Tarifas
*Define la estructura de precios y cargos adicionales.*

- **Tarifas Base**: Diaria, Semanal, Mensual.
- **Descuentos**: Porcentajes por arriendo semanal o mensual.
- **Horas Extras**: Tarifas diferenciadas para L-V, Sábados (AM/PM), Domingos y Festivos. Recargos nocturnos.
- **Seguros**: Inclusión de seguros (equipo/operador), Costo RC, Observaciones de pólizas.
- **Imprevistos**: Cláusulas de reajuste, Recargos por altura adicional (cada X metros).
- **Extras**: Costos estimados de combustible, Alquiler de generador, Otros cargos.

## 4. Datos de Facturación y Legales (Snapshot)
*Congela los datos comerciales para la cotización específica.*

- **Proveedor**: Datos fiscales de la empresa emisora ("Grúas Torres").
- **Cliente**: Copia de RUT, Razón Social, Giro y Dirección al momento de cotizar.
- **Financiero**: Datos de cuenta bancaria, Orden de compra, Vigencia oferta.
- **Legal**: Cláusulas de arbitraje y fuerza mayor.

## 5. Seguridad y Responsabilidades en Obra
*Establece el marco de seguridad y deberes de las partes.*

- **Certificaciones**: Vigencia de máquina, Plan de montaje, Revisión de terreno.
- **Matriz de Responsabilidades**: Checkbox para asignar quién cubre:
    - Mantención, Repuestos, Sueldos (Proveedor)
    - Combustible, Permisos, EPP, Inducción (Cliente)
- **Condiciones**: Exigencias prevencionistas (APR/ODI) y condiciones de entrega segura.

## 6. Formalización y Cierre
*Datos finales para la validez legal del documento.*

- **Lugar Emisión**: Ciudad/Comuna de emisión (ej: Santiago).
- **Firma Proveedor**: Nombre y cargo del representante de ventas.
- **Aceptación Cliente**: Campos para registrar quién aceptó la oferta, su cargo, RUT y fecha de aceptación (útil para trazabilidad post-negociación).



## Cambios Realizados

### Backend (Base de Datos & API)
- **Migraciones SQL**: 
    - `add-technical-fields.sql`
    - `add-logistica-fields.sql`
    - `add-costos-fields.sql`
- **Entidad `Cotizacion`**: Se agregaron más de 40 nuevas columnas para almacenar estos datos estructurados.

### Frontend (Angular)
- **Servicio `CotizacionesService`**: Interfaz actualizada con todos los nuevos campos opcionales.
- **Formulario `CotizacionFormComponent`**:
    - **TypeScript**: `FormGroup` expandido con todos los campos y lógica de carga (`patchValue`) para edición.
    - **HTML**: Se agregaron 3 nuevas secciones colapsables visualmente integradas:
        1. "Especificaciones Técnicas del Equipo"
        2. "Información Logística y Operativa"
        3. "Desglose de Costos y Tarifas"

## Siguientes Pasos (Mejoras Futuras)
1. **Cálculos Automáticos**: Implementar lógica en el frontend para calcular totales estimados basados en las tarifas y tiempos ingresados.
2. **Generación de PDF**: Actualizar la plantilla de generación de PDF para incluir estas nuevas secciones de manera ordenada y profesional.
3. **Plantillas de Cotización**: Permitir guardar "sets" de estos valores como plantillas para no reingresar datos comunes de equipos o servicios estándar.
