# Campos Técnicos del Equipo - Formulario de Cotizaciones

## Resumen de Cambios

Se han agregado campos técnicos detallados al formulario de cotizaciones para permitir especificar las características técnicas del equipo cotizado, según los requerimientos del usuario.

## 📋 Campos Agregados

### 1. Especificaciones Básicas del Equipo
- **Tipo de Grúa**: Select con opciones (Grúa Torre, Grúa Móvil, Pluma, Equipo de Apoyo, Otro)
- **Modelo**: Texto libre (ej: "JASO JT-5013")
- **Capacidad**: Número decimal en toneladas (ej: 4.0)
- **Altura Máxima**: Número decimal en metros (ej: 41.0)
- **Alcance Máximo**: Número decimal en metros (ej: 55.0)

### 2. Requerimientos de Operación
- **Alimentación Eléctrica**: Texto libre (ej: "220/380V trifásico")
- **Tipo de Combustible/Energía**: Select (Eléctrico, Diésel, Gasolina, Híbrido, Otro)
- **Potencia Nominal**: Número decimal en kW o HP (ej: 75.0)
- **Espacio de Montaje**: Texto libre (ej: "Zapata", "Empotrada")
- **Año de Fabricación**: Número entero (ej: 2020)
- **Antigüedad**: Número entero en años (ej: 3)

### 3. Implementos y Certificaciones
- **Implementos Adicionales**: Textarea para describir ejes, contrapesos, accesorios especiales
- **Certificados Técnicos**: Textarea para listar certificados OCA, certificados de montaje, etc.

## 🗄️ Cambios en Base de Datos

### Migración SQL Ejecutada
**Archivo**: `backend/migrations/add-technical-fields.sql`

Se agregaron las siguientes columnas a la tabla `cotizaciones`:

```sql
ALTER TABLE cotizaciones
ADD COLUMN tipo_grua VARCHAR(100) NULL,
ADD COLUMN modelo_grua VARCHAR(150) NULL,
ADD COLUMN capacidad_grua DECIMAL(10,2) NULL,
ADD COLUMN altura_maxima DECIMAL(10,2) NULL,
ADD COLUMN alcance_maximo DECIMAL(10,2) NULL,
ADD COLUMN alimentacion VARCHAR(100) NULL,
ADD COLUMN tipo_combustible VARCHAR(50) NULL,
ADD COLUMN potencia_nominal DECIMAL(10,2) NULL,
ADD COLUMN espacio_montaje VARCHAR(200) NULL,
ADD COLUMN anio_fabricacion INT NULL,
ADD COLUMN antiguedad_equipo INT NULL,
ADD COLUMN implementos_adicionales TEXT NULL,
ADD COLUMN certificados_tecnicos TEXT NULL;
```

**Estado**: ✅ Migración ejecutada exitosamente

## 🔧 Cambios en Backend

### 1. Entidad TypeORM
**Archivo**: `backend/src/cotizaciones/entities/cotizacion.entity.ts`

Se agregaron 13 nuevas propiedades con decoradores `@Column` correspondientes a los campos técnicos.

### 2. Validación
Todos los campos son **opcionales** (nullable: true), permitiendo flexibilidad en el llenado del formulario.

## 🎨 Cambios en Frontend

### 1. Interfaz TypeScript
**Archivo**: `frontend/src/app/features/cotizaciones/services/cotizaciones.service.ts`

Se actualizó la interfaz `Cotizacion` para incluir los 13 nuevos campos técnicos como propiedades opcionales.

### 2. Componente de Formulario
**Archivo**: `frontend/src/app/features/cotizaciones/pages/cotizacion-form/cotizacion-form.component.ts`

- Se agregaron los 13 campos al `FormGroup` en el constructor
- Se actualizó el método `loadCotizacion()` para cargar estos campos al editar una cotización existente
- Los campos se incluyen automáticamente en el DTO al enviar el formulario

### 3. Template HTML
**Archivo**: `frontend/src/app/features/cotizaciones/pages/cotizacion-form/cotizacion-form.component.html`

Se agregó una nueva sección completa **"Especificaciones Técnicas del Equipo"** entre la sección de "Información Básica" y "Cláusulas Legales y Normativas".

La sección incluye:
- Grid responsivo con los campos de entrada
- Placeholders descriptivos con ejemplos
- Textos de ayuda (small.form-text) para campos complejos
- Validación de rangos para campos numéricos

## 📝 Ejemplo de Uso

Al crear o editar una cotización, el usuario puede completar:

```
Tipo de Grúa: Grúa Torre
Modelo: JASO JT-5013
Capacidad: 4 toneladas
Altura Máxima: 41 metros
Alcance Máximo: 55 metros
Alimentación: 220/380V trifásico
Tipo de Combustible: Eléctrico
Potencia Nominal: 75 kW
Espacio de Montaje: Zapata
Año de Fabricación: 2020
Antigüedad: 3 años
Implementos Adicionales: Ejes adicionales, contrapesos de 2 toneladas
Certificados Técnicos: Certificado OCA vigente hasta 12/2025, Certificado de montaje SEC
```

## 🎯 Beneficios

1. **Cotizaciones más completas**: Toda la información técnica del equipo en un solo lugar
2. **Profesionalismo**: Cotizaciones con especificaciones técnicas detalladas
3. **Trazabilidad**: Registro histórico de las características del equipo cotizado
4. **Flexibilidad**: Campos opcionales permiten adaptarse a diferentes tipos de equipos
5. **Integración futura**: Base para generar PDFs profesionales con especificaciones técnicas

## ✅ Estado de Implementación

- [x] Migración SQL ejecutada
- [x] Entidad backend actualizada
- [x] Interfaz TypeScript actualizada
- [x] FormGroup actualizado
- [x] Template HTML actualizado
- [x] Carga de datos en modo edición
- [x] Envío de datos al backend

## 🔄 Próximos Pasos Sugeridos

1. **Validaciones adicionales**: Agregar validaciones personalizadas (ej: año de fabricación no puede ser futuro)
2. **Auto-cálculo de antigüedad**: Calcular automáticamente la antigüedad basándose en el año de fabricación
3. **Integración con módulo de equipos**: Pre-llenar campos técnicos al seleccionar un equipo existente
4. **Visualización en PDF**: Incluir especificaciones técnicas en el PDF de la cotización
5. **Catálogo de modelos**: Crear un catálogo de modelos predefinidos para autocompletar campos

## 📚 Documentación Relacionada

- [MODULO_COTIZACIONES.md](./MODULO_COTIZACIONES.md)
- [DISENO_INTERFAZ_COTIZACIONES.md](./DISENO_INTERFAZ_COTIZACIONES.md)
- [SISTEMA_PRECIOS_COTIZACIONES.md](./SISTEMA_PRECIOS_COTIZACIONES.md)
