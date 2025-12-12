# 🎯 Sistema de Precios - Resumen Ejecutivo

## 📊 Arquitectura Completa

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUJO DE PRECIOS                              │
└─────────────────────────────────────────────────────────────────┘

1. PRECIO BASE (equipos_precios)
   ├─ Venta: $50,000,000
   ├─ Renta día: $150,000
   ├─ Renta semana: $900,000
   └─ Renta mes: $3,000,000
   
2. LISTA DE PRECIOS CLIENTE (clientes_listas_precios)
   ├─ Cliente VIP: -15% en todo
   ├─ Cliente Corporativo: -10% en todo
   └─ Cliente Especial: Precios fijos por equipo
   
3. PRECIO CALCULADO
   ├─ Precio base: $3,000,000
   ├─ Descuento lista: -15% = $2,550,000
   └─ Precio sugerido: $2,550,000
   
4. NEGOCIACIÓN (según rol)
   ├─ Comercial: Hasta -10% ($2,700,000)
   ├─ Jefe Técnico: Hasta -25% ($2,250,000)
   ├─ Finanzas: Hasta -50% ($1,500,000)
   └─ Admin: Sin límite
   
5. PRECIO FINAL NEGOCIADO
   └─ $2,400,000 (con motivo registrado)
   
6. BLOQUEO AL APROBAR
   └─ Precio fijo: $2,400,000 ✅ (inmutable)
   
7. FACTURACIÓN
   └─ Usa precio bloqueado: $2,400,000
```

---

## 🗄️ Tablas Creadas

### **1. equipos_precios**
- Precios base por tipo de tarifa (venta, renta día/semana/mes)
- Precio mínimo negociable
- Costos operacionales y mantenimiento
- Vigencia con fechas inicio/fin

### **2. clientes_listas_precios**
- Listas personalizadas por cliente
- Tipos de ajuste: porcentaje, monto fijo, precio especial
- Aplicación: todos, categoría, equipo específico
- Prioridad y vigencia

### **3. clientes_precios_especificos**
- Precios específicos por equipo y cliente
- Vinculado a lista de precios
- Por tipo de tarifa

### **4. cotizacion_items (actualizada)**
Nuevos campos:
- `tipo_tarifa` - Tipo de tarifa aplicada
- `precio_base_original` - Precio base al cotizar
- `precio_lista_cliente` - Precio según lista
- `precio_minimo` - Precio mínimo negociable
- `motivo_ajuste` - Motivo de cambio de precio
- `margen_utilidad` - Margen calculado
- `precio_bloqueado` - Si está bloqueado
- `fecha_bloqueo` - Cuándo se bloqueó

### **5. cotizaciones (actualizada)**
Nuevos campos:
- `precios_bloqueados` - Si los precios están fijos
- `fecha_bloqueo_precios` - Cuándo se bloquearon

---

## 🔄 Flujo de Trabajo

### **Paso 1: Crear Cotización**
```typescript
// Usuario selecciona cliente
const cliente = await obtenerCliente(123);

// Sistema verifica si tiene lista de precios
const listaPrecios = await obtenerListaPreciosCliente(cliente.id);
// → Cliente VIP: 15% descuento en todo
```

### **Paso 2: Agregar Equipo**
```typescript
// Usuario selecciona grúa torre para renta mensual
const equipo = await obtenerEquipo(789);

// Sistema calcula precio
const precio = await calcularPrecio(equipo.id, cliente.id, 'renta_mes');
/*
  precio_base_original: $3,000,000
  precio_lista_cliente: $2,550,000 (15% desc)
  precio_sugerido: $2,550,000
  precio_minimo: $2,500,000
  precio_maximo: $4,500,000
*/

// Se crea ítem con precio sugerido
const item = await crearItem({
  equipo_id: 789,
  tipo_tarifa: 'renta_mes',
  cantidad: 3,
  precio_unitario: 2550000,
  precio_base_original: 3000000,
  precio_lista_cliente: 2550000
});
```

### **Paso 3: Negociación**
```typescript
// Cliente pide mejor precio
// Comercial intenta bajar a $2,400,000 (20% desc)
await ajustarPrecio(item.id, 2400000, 'Cliente frecuente');
// ❌ Error: Comercial solo puede hasta 10% (-$300,000)

// Jefe aprueba (puede hasta 25%)
await ajustarPrecio(item.id, 2400000, 'Aprobado por jefe');
// ✅ Éxito - Precio ajustado con motivo registrado
```

### **Paso 4: Envío y Aprobación**
```typescript
// Comercial envía a aprobación
await cambiarEstado(cotizacion.id, 'pendiente');

// Finanzas aprueba
await cambiarEstado(cotizacion.id, 'aprobada');

// Sistema bloquea precios automáticamente
await bloquearPrecios(cotizacion.id);
/*
  - precio_bloqueado = true
  - fecha_bloqueo = NOW()
  - Snapshot guardado en versiones
*/
```

### **Paso 5: Facturación**
```typescript
// Facturación crea factura
const factura = await crearFacturaDesde Cotizacion(cotizacion.id);
/*
  - Usa precios bloqueados
  - Copia ítems con precios fijos
  - Vincula con cotizacion_id
*/
```

---

## 👥 Permisos de Negociación

| Rol | Puede Modificar | Descuento Máximo | Bajo Mínimo |
|-----|----------------|------------------|-------------|
| **Comercial** | ✅ | 10% | ❌ |
| **Oficina Técnica** | ✅ | 25% | ❌ |
| **Finanzas** | ✅ | 50% | ✅ |
| **Administrador** | ✅ | Sin límite | ✅ |

---

## 📝 Tipos de Ítems

### **Con Equipo Vinculado**
```typescript
{
  equipo_id: 789,
  tipo: 'equipo',
  tipo_tarifa: 'renta_mes',
  descripcion: 'Arriendo mensual - Grúa Torre XYZ',
  precio_base_original: 3000000,
  precio_lista_cliente: 2550000,
  precio_unitario: 2400000,
  precio_minimo: 2500000
}
```

### **Sin Equipo (Servicio)**
```typescript
{
  equipo_id: null,
  tipo: 'servicio',
  tipo_tarifa: null,
  descripcion: 'Transporte de equipo a obra',
  precio_base_original: null,
  precio_lista_cliente: null,
  precio_unitario: 150000,
  precio_minimo: null
}
```

---

## 🔒 Seguridad de Precios

### **Antes de Aprobar**
- ✅ Precios editables (según permisos)
- ✅ Negociación permitida
- ✅ Ajustes con motivo
- ✅ Validación de rangos

### **Después de Aprobar**
- ❌ Precios bloqueados (inmutables)
- ❌ No se puede editar
- ✅ Snapshot guardado
- ✅ Factura usa precios fijos

---

## 📊 Cálculo de Márgenes

```typescript
Costo Total = Costo Operacional + Costo Mantenimiento
Margen Bruto = Precio Venta - Costo Total
Margen % = (Margen Bruto / Precio Venta) × 100
Markup = (Margen Bruto / Costo Total) × 100

Ejemplo:
- Costo Operacional: $1,800,000
- Costo Mantenimiento: $150,000
- Costo Total: $1,950,000
- Precio Venta: $2,400,000
- Margen Bruto: $450,000
- Margen %: 18.75%
- Markup: 23.08%
```

---

## 🎨 UI Recomendada

### **Selector de Equipo**
```
┌─────────────────────────────────────────┐
│ Seleccionar Equipo                  ▼   │
├─────────────────────────────────────────┤
│ Grúa Torre XYZ        $2,550,000/mes    │
│ Grúa Móvil ABC        $1,200,000/mes    │
│ Pluma Telescópica     $800,000/día      │
└─────────────────────────────────────────┘

Información de Precio:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Precio base:          $3,000,000
Precio lista cliente: $2,550,000 ✓
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Precio sugerido:      $2,550,000

Rango negociable: $2,500,000 - $4,500,000
```

### **Editor de Precio**
```
┌─────────────────────────────────────────┐
│ Precio Unitario                          │
│ ┌─────────────────────────────────────┐ │
│ │ $ 2,400,000                         │ │
│ └─────────────────────────────────────┘ │
│ Margen: 18.75%                          │
│                                          │
│ ⚠️ Margen por debajo del mínimo (20%)   │
│                                          │
│ Motivo del ajuste:                      │
│ ┌─────────────────────────────────────┐ │
│ │ Cliente frecuente con contrato      │ │
│ │ anual                                │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### **Precio Bloqueado**
```
┌─────────────────────────────────────────┐
│ Arriendo mensual - Grúa Torre XYZ       │
│ $2,400,000/mes × 3 meses                │
│                                          │
│ [🔒 Precio fijo]                        │
│ Bloqueado el 12/12/2025                 │
│                                          │
│ ℹ️ Este precio no se puede modificar    │
└─────────────────────────────────────────┘
```

---

## ✅ Checklist de Implementación

### **Base de Datos**
- [x] Tabla `equipos_precios` creada
- [x] Tabla `clientes_listas_precios` creada
- [x] Tabla `clientes_precios_especificos` creada
- [x] Campos agregados a `cotizacion_items`
- [x] Campos agregados a `cotizaciones`
- [ ] Datos de ejemplo cargados

### **Backend**
- [ ] Servicio de cálculo de precios
- [ ] Servicio de listas de precios
- [ ] Validación de permisos de negociación
- [ ] Cálculo de márgenes
- [ ] Bloqueo automático al aprobar
- [ ] Endpoints REST

### **Frontend**
- [ ] Selector de equipo con precios
- [ ] Editor de precio con validación
- [ ] Indicador de margen
- [ ] Campo de motivo de ajuste
- [ ] Indicador de precio bloqueado
- [ ] Gestión de listas de precios

---

## 📚 Archivos Creados

1. **`SISTEMA_PRECIOS_COTIZACIONES.md`** - Documentación completa
2. **`modulo_precios.sql`** - Script de base de datos
3. **`RESUMEN_PRECIOS.md`** - Este resumen

---

## 🚀 Próximos Pasos

1. **Ejecutar** `modulo_precios.sql` en la base de datos
2. **Implementar** servicios de backend
3. **Crear** componentes de frontend
4. **Probar** flujo completo de precios
5. **Cargar** datos de precios reales

---

**Estado**: ✅ Diseño Completado  
**Fecha**: 12/12/2025  
**Versión**: 1.0
