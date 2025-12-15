# Comparación: Datos de Equipo vs Campos Técnicos en Cotización

## 📊 Estructura de Datos

### Entidad `Equipo` (Módulo de Equipos)
```typescript
{
  id: number;
  nombre: string;                    // Ej: "Grúa Torre Principal"
  marca: string;                     // Ej: "Linden Comansa"
  modelo: string;                    // Ej: "11LC-160"
  tipo: TipoEquipo;                  // GRUA_TORRE | GRUA_MOVIL | PLUMA | EQUIPO_APOYO | OTRO
  alturaMax: number;                 // Ej: 41.00 metros
  capacidadMax: number;              // Ej: 4.00 toneladas
  descripcion?: string;
  foto?: string;
  estado: EstadoEquipo;              // OPERATIVA | MANTENCION | FUERA_SERVICIO | BAJA
  estadoComercial: EstadoComercialEquipo; // DISPONIBLE | RESERVADO | COMPROMETIDO | NO_DISPONIBLE
  
  // Datos Financieros (TCO)
  valorAdquisicion: number;
  vidaUtilAnios: number;
  costoSeguroAnual: number;
  costoMantenimientoMensual: number;
  costoOperadorMensual: number;
}
```

### Campos Técnicos en `Cotizacion` (Nuevos)
```typescript
{
  // ... campos existentes de cotización ...
  
  // Especificaciones Básicas
  tipo_grua?: string;                // Ej: "GRUA_TORRE"
  modelo_grua?: string;              // Ej: "JASO JT-5013"
  capacidad_grua?: number;           // Ej: 4.00 toneladas
  altura_maxima?: number;            // Ej: 41.00 metros
  alcance_maximo?: number;           // Ej: 55.00 metros
  
  // Requerimientos de Operación
  alimentacion?: string;             // Ej: "220/380V trifásico"
  tipo_combustible?: string;         // Ej: "Eléctrico"
  potencia_nominal?: number;         // Ej: 75.00 kW
  espacio_montaje?: string;          // Ej: "Zapata"
  anio_fabricacion?: number;         // Ej: 2020
  antiguedad_equipo?: number;        // Ej: 3 años
  
  // Implementos y Certificaciones
  implementos_adicionales?: string;  // Texto libre
  certificados_tecnicos?: string;    // Texto libre
}
```

## 🔄 Mapeo de Campos

### Campos que se pueden copiar desde Equipo
| Campo en Equipo | Campo en Cotización | Notas |
|----------------|---------------------|-------|
| `tipo` | `tipo_grua` | Mismo valor enum |
| `modelo` | `modelo_grua` | Copia directa |
| `capacidadMax` | `capacidad_grua` | Copia directa |
| `alturaMax` | `altura_maxima` | Copia directa |
| `marca` | - | No se mapea directamente, pero podría incluirse en `modelo_grua` |

### Campos exclusivos de Cotización (No existen en Equipo)
- `alcance_maximo` ⭐ **NUEVO**
- `alimentacion` ⭐ **NUEVO**
- `tipo_combustible` ⭐ **NUEVO**
- `potencia_nominal` ⭐ **NUEVO**
- `espacio_montaje` ⭐ **NUEVO**
- `anio_fabricacion` ⭐ **NUEVO**
- `antiguedad_equipo` ⭐ **NUEVO**
- `implementos_adicionales` ⭐ **NUEVO**
- `certificados_tecnicos` ⭐ **NUEVO**

## 💡 Ejemplo Completo

### Datos de un Equipo en el Sistema
```json
{
  "id": 1,
  "nombre": "Grúa Torre Principal Obra Centro",
  "marca": "Linden Comansa",
  "modelo": "11LC-160",
  "tipo": "GRUA_TORRE",
  "alturaMax": 41.00,
  "capacidadMax": 4.00,
  "descripcion": "Grúa torre para construcción de edificios",
  "estado": "OPERATIVA",
  "estadoComercial": "DISPONIBLE"
}
```

### Campos Técnicos en Cotización (Completados)
```json
{
  "tipo_grua": "GRUA_TORRE",
  "modelo_grua": "Linden Comansa 11LC-160",
  "capacidad_grua": 4.00,
  "altura_maxima": 41.00,
  "alcance_maximo": 55.00,
  "alimentacion": "220/380V trifásico",
  "tipo_combustible": "Eléctrico",
  "potencia_nominal": 75.00,
  "espacio_montaje": "Zapata de hormigón 4x4m",
  "anio_fabricacion": 2020,
  "antiguedad_equipo": 3,
  "implementos_adicionales": "2 ejes adicionales de 10m, contrapesos de 2 toneladas, gancho auxiliar",
  "certificados_tecnicos": "Certificado OCA vigente hasta 12/2025, Certificado de montaje SEC, Certificado de operación municipal"
}
```

## 🎯 Ventajas de Tener Campos Separados

### 1. **Independencia de Datos**
- Los datos del equipo en el módulo de equipos pueden cambiar
- La cotización mantiene un snapshot de las especificaciones técnicas al momento de cotizar
- Historial inmutable de lo que se cotizó

### 2. **Flexibilidad**
- Se pueden cotizar equipos que aún no están en el sistema
- Se pueden agregar detalles específicos para cada cotización
- Permite personalizar la información técnica según el cliente

### 3. **Información Adicional**
- Campos como `alcance_maximo`, `alimentacion`, `certificados_tecnicos` no existen en la entidad Equipo
- Estos son específicos para la cotización y pueden variar según la configuración

### 4. **Trazabilidad**
- Registro histórico de qué se cotizó exactamente
- Útil para auditorías y seguimiento de cambios

## 🚀 Mejora Futura Sugerida

### Auto-completado desde Equipo
Cuando el usuario seleccione un equipo en el formulario de cotización, se podrían pre-llenar automáticamente los campos técnicos:

```typescript
onEquipoSelected(equipoId: number) {
  this.equiposService.getById(equipoId).subscribe(equipo => {
    this.form.patchValue({
      tipo_grua: equipo.tipo,
      modelo_grua: `${equipo.marca} ${equipo.modelo}`,
      capacidad_grua: equipo.capacidadMax,
      altura_maxima: equipo.alturaMax,
      // Los demás campos el usuario los completa manualmente
    });
  });
}
```

## 📋 Checklist de Implementación

- [x] Migración SQL ejecutada
- [x] Campos agregados a entidad Cotizacion
- [x] Interfaz TypeScript actualizada
- [x] Formulario HTML actualizado
- [x] FormGroup configurado
- [ ] Auto-completado desde módulo de equipos (Futuro)
- [ ] Validaciones personalizadas (Futuro)
- [ ] Inclusión en PDF de cotización (Futuro)
