# 🧮 Lógica de Cálculo - Módulo de Cotizaciones

## 📐 Fórmulas Matemáticas

### **1. Subtotal por Ítem**

```
SUBTOTAL_ITEM = CANTIDAD × PRECIO_UNITARIO × (1 - DESCUENTO/100)
```

**Donde:**
- `CANTIDAD` > 0 (obligatorio)
- `PRECIO_UNITARIO` > 0 (obligatorio)
- `DESCUENTO` ≥ 0 y ≤ 100 (porcentaje)

**Ejemplo:**
```
Cantidad: 5 días
Precio Unitario: $100,000
Descuento: 10%

SUBTOTAL_ITEM = 5 × 100,000 × (1 - 10/100)
SUBTOTAL_ITEM = 5 × 100,000 × 0.90
SUBTOTAL_ITEM = $450,000
```

---

### **2. Subtotal de Cotización**

```
SUBTOTAL_COTIZACION = Σ(SUBTOTAL_ITEM₁ + SUBTOTAL_ITEM₂ + ... + SUBTOTAL_ITEMₙ)
```

**Ejemplo:**
```
Ítem 1: $450,000
Ítem 2: $300,000
Ítem 3: $150,000

SUBTOTAL_COTIZACION = 450,000 + 300,000 + 150,000
SUBTOTAL_COTIZACION = $900,000
```

---

### **3. Cálculo de IVA**

```
SI requiere_factura = true ENTONCES
    MONTO_IVA = SUBTOTAL_COTIZACION × (IVA_PORCENTAJE / 100)
SINO
    MONTO_IVA = 0
FIN SI
```

**Donde:**
- `IVA_PORCENTAJE` = 19% (por defecto en Chile)

**Ejemplo con factura:**
```
Subtotal: $900,000
IVA: 19%

MONTO_IVA = 900,000 × (19/100)
MONTO_IVA = 900,000 × 0.19
MONTO_IVA = $171,000
```

**Ejemplo sin factura:**
```
MONTO_IVA = $0
```

---

### **4. Total de Cotización**

```
TOTAL_COTIZACION = SUBTOTAL_COTIZACION + MONTO_IVA
```

**Ejemplo:**
```
Subtotal: $900,000
IVA: $171,000

TOTAL_COTIZACION = 900,000 + 171,000
TOTAL_COTIZACION = $1,071,000
```

---

### **5. Porcentaje de Utilidad**

El porcentaje de utilidad se aplica **sobre el costo** para obtener el precio de venta.

```
PRECIO_VENTA = COSTO × (1 + UTILIDAD/100)
```

**O al revés, para calcular utilidad desde precio:**

```
UTILIDAD_PORCENTAJE = ((PRECIO_VENTA - COSTO) / COSTO) × 100
```

**Ejemplo:**
```
Costo: $60,000
Utilidad deseada: 40%

PRECIO_VENTA = 60,000 × (1 + 40/100)
PRECIO_VENTA = 60,000 × 1.40
PRECIO_VENTA = $84,000
```

---

### **6. Margen de Utilidad**

El margen se calcula **sobre el precio de venta**.

```
MARGEN_PORCENTAJE = ((PRECIO_VENTA - COSTO) / PRECIO_VENTA) × 100
```

**Ejemplo:**
```
Precio Venta: $84,000
Costo: $60,000

MARGEN_PORCENTAJE = ((84,000 - 60,000) / 84,000) × 100
MARGEN_PORCENTAJE = (24,000 / 84,000) × 100
MARGEN_PORCENTAJE = 28.57%
```

**⚠️ Diferencia entre Utilidad y Margen:**
- **Utilidad**: Se calcula sobre el COSTO (markup)
- **Margen**: Se calcula sobre el PRECIO DE VENTA

---

## 🔢 Pseudocódigo Completo

### **Función: Calcular Subtotal de Ítem**

```pseudocode
FUNCIÓN calcularSubtotalItem(cantidad, precioUnitario, descuento)
    // Validaciones
    SI cantidad <= 0 ENTONCES
        LANZAR ERROR "La cantidad debe ser mayor a 0"
    FIN SI
    
    SI precioUnitario <= 0 ENTONCES
        LANZAR ERROR "El precio unitario debe ser mayor a 0"
    FIN SI
    
    SI descuento < 0 O descuento > 100 ENTONCES
        LANZAR ERROR "El descuento debe estar entre 0 y 100"
    FIN SI
    
    // Cálculo
    subtotal = cantidad × precioUnitario × (1 - descuento/100)
    
    // Redondear a 2 decimales
    subtotal = REDONDEAR(subtotal, 2)
    
    RETORNAR subtotal
FIN FUNCIÓN
```

---

### **Función: Calcular Totales de Cotización**

```pseudocode
FUNCIÓN calcularTotalesCotizacion(cotizacionId)
    // 1. Obtener todos los ítems
    items = OBTENER_ITEMS_DE_COTIZACION(cotizacionId)
    
    // 2. Validar que haya al menos un ítem
    SI items.longitud = 0 ENTONCES
        LANZAR ERROR "La cotización debe tener al menos un ítem"
    FIN SI
    
    // 3. Calcular subtotal sumando todos los ítems
    subtotalCotizacion = 0
    
    PARA CADA item EN items HACER
        // Validar ítem
        SI item.cantidad <= 0 O item.precioUnitario <= 0 ENTONCES
            LANZAR ERROR "Ítem inválido: " + item.descripcion
        FIN SI
        
        // Sumar subtotal del ítem
        subtotalCotizacion = subtotalCotizacion + item.subtotal
    FIN PARA
    
    // 4. Obtener configuración de la cotización
    cotizacion = OBTENER_COTIZACION(cotizacionId)
    
    // 5. Calcular IVA si requiere factura
    montoIva = 0
    SI cotizacion.requiereFactura = true ENTONCES
        porcentajeIva = cotizacion.iva // Por defecto 19%
        montoIva = subtotalCotizacion × (porcentajeIva / 100)
        montoIva = REDONDEAR(montoIva, 2)
    FIN SI
    
    // 6. Calcular total
    totalCotizacion = subtotalCotizacion + montoIva
    totalCotizacion = REDONDEAR(totalCotizacion, 2)
    
    // 7. Validar coherencia
    SI totalCotizacion < subtotalCotizacion ENTONCES
        LANZAR ERROR "Error de cálculo: total menor que subtotal"
    FIN SI
    
    // 8. Retornar resultado
    RETORNAR {
        subtotal: subtotalCotizacion,
        montoIva: montoIva,
        total: totalCotizacion,
        porcentajeIva: cotizacion.iva,
        requiereFactura: cotizacion.requiereFactura
    }
FIN FUNCIÓN
```

---

### **Función: Calcular Precio con Utilidad**

```pseudocode
FUNCIÓN calcularPrecioConUtilidad(costo, porcentajeUtilidad)
    // Validaciones
    SI costo <= 0 ENTONCES
        LANZAR ERROR "El costo debe ser mayor a 0"
    FIN SI
    
    SI porcentajeUtilidad < 0 O porcentajeUtilidad > 100 ENTONCES
        LANZAR ERROR "El porcentaje de utilidad debe estar entre 0 y 100"
    FIN SI
    
    // Cálculo
    precioVenta = costo × (1 + porcentajeUtilidad/100)
    precioVenta = REDONDEAR(precioVenta, 2)
    
    // Calcular margen
    margen = ((precioVenta - costo) / precioVenta) × 100
    margen = REDONDEAR(margen, 2)
    
    RETORNAR {
        costo: costo,
        utilidadPorcentaje: porcentajeUtilidad,
        precioVenta: precioVenta,
        margenPorcentaje: margen,
        utilidadMonto: precioVenta - costo
    }
FIN FUNCIÓN
```

---

### **Función: Validar Ítem**

```pseudocode
FUNCIÓN validarItem(item)
    errores = []
    
    // Validar cantidad
    SI item.cantidad ES NULO O item.cantidad <= 0 ENTONCES
        errores.AGREGAR("La cantidad debe ser mayor a 0")
    FIN SI
    
    // Validar precio unitario
    SI item.precioUnitario ES NULO O item.precioUnitario <= 0 ENTONCES
        errores.AGREGAR("El precio unitario debe ser mayor a 0")
    FIN SI
    
    // Validar descuento
    SI item.descuento < 0 O item.descuento > 100 ENTONCES
        errores.AGREGAR("El descuento debe estar entre 0 y 100")
    FIN SI
    
    // Validar descripción
    SI item.descripcion ES NULO O item.descripcion.LONGITUD = 0 ENTONCES
        errores.AGREGAR("La descripción es obligatoria")
    FIN SI
    
    // Validar unidad
    SI item.unidad ES NULO O item.unidad.LONGITUD = 0 ENTONCES
        errores.AGREGAR("La unidad es obligatoria")
    FIN SI
    
    // Validar subtotal coherente
    subtotalCalculado = item.cantidad × item.precioUnitario × (1 - item.descuento/100)
    subtotalCalculado = REDONDEAR(subtotalCalculado, 2)
    
    SI ABS(item.subtotal - subtotalCalculado) > 0.01 ENTONCES
        errores.AGREGAR("El subtotal no coincide con el cálculo")
    FIN SI
    
    // Retornar resultado
    SI errores.LONGITUD > 0 ENTONCES
        RETORNAR {
            valido: false,
            errores: errores
        }
    SINO
        RETORNAR {
            valido: true,
            errores: []
        }
    FIN SI
FIN FUNCIÓN
```

---

## 💻 Implementación en TypeScript

### **Servicio de Cálculos**

```typescript
// cotizaciones-calculos.service.ts

export class CotizacionesCalculosService {
  
  /**
   * Calcula el subtotal de un ítem
   */
  calcularSubtotalItem(
    cantidad: number,
    precioUnitario: number,
    descuento: number = 0
  ): number {
    // Validaciones
    if (cantidad <= 0) {
      throw new BadRequestException('La cantidad debe ser mayor a 0');
    }
    
    if (precioUnitario <= 0) {
      throw new BadRequestException('El precio unitario debe ser mayor a 0');
    }
    
    if (descuento < 0 || descuento > 100) {
      throw new BadRequestException('El descuento debe estar entre 0 y 100');
    }
    
    // Cálculo
    const subtotal = cantidad * precioUnitario * (1 - descuento / 100);
    
    // Redondear a 2 decimales
    return Math.round(subtotal * 100) / 100;
  }
  
  /**
   * Calcula los totales de una cotización
   */
  async calcularTotalesCotizacion(cotizacionId: number): Promise<TotalesCotizacion> {
    // 1. Obtener cotización
    const cotizacion = await this.prisma.cotizaciones.findUnique({
      where: { id: cotizacionId },
      include: {
        items: true
      }
    });
    
    if (!cotizacion) {
      throw new NotFoundException('Cotización no encontrada');
    }
    
    // 2. Validar que tenga ítems
    if (cotizacion.items.length === 0) {
      throw new BadRequestException('La cotización debe tener al menos un ítem');
    }
    
    // 3. Calcular subtotal
    let subtotal = 0;
    
    for (const item of cotizacion.items) {
      // Validar ítem
      if (item.cantidad <= 0 || item.precioUnitario <= 0) {
        throw new BadRequestException(`Ítem inválido: ${item.descripcion}`);
      }
      
      // Sumar subtotal
      subtotal += item.subtotal;
    }
    
    // Redondear subtotal
    subtotal = Math.round(subtotal * 100) / 100;
    
    // 4. Calcular IVA
    let montoIva = 0;
    
    if (cotizacion.requiere_factura) {
      montoIva = subtotal * (cotizacion.iva / 100);
      montoIva = Math.round(montoIva * 100) / 100;
    }
    
    // 5. Calcular total
    const total = Math.round((subtotal + montoIva) * 100) / 100;
    
    // 6. Validar coherencia
    if (total < subtotal) {
      throw new InternalServerErrorException('Error de cálculo: total menor que subtotal');
    }
    
    return {
      subtotal,
      montoIva,
      total,
      porcentajeIva: cotizacion.iva,
      requiereFactura: cotizacion.requiere_factura,
      cantidadItems: cotizacion.items.length
    };
  }
  
  /**
   * Calcula precio con utilidad
   */
  calcularPrecioConUtilidad(
    costo: number,
    porcentajeUtilidad: number
  ): CalculoUtilidad {
    // Validaciones
    if (costo <= 0) {
      throw new BadRequestException('El costo debe ser mayor a 0');
    }
    
    if (porcentajeUtilidad < 0 || porcentajeUtilidad > 100) {
      throw new BadRequestException('El porcentaje de utilidad debe estar entre 0 y 100');
    }
    
    // Cálculo de precio
    const precioVenta = costo * (1 + porcentajeUtilidad / 100);
    const precioVentaRedondeado = Math.round(precioVenta * 100) / 100;
    
    // Cálculo de margen
    const margen = ((precioVentaRedondeado - costo) / precioVentaRedondeado) * 100;
    const margenRedondeado = Math.round(margen * 100) / 100;
    
    return {
      costo,
      utilidadPorcentaje: porcentajeUtilidad,
      precioVenta: precioVentaRedondeado,
      margenPorcentaje: margenRedondeado,
      utilidadMonto: precioVentaRedondeado - costo
    };
  }
  
  /**
   * Valida un ítem
   */
  validarItem(item: Partial<CotizacionItem>): ValidacionResultado {
    const errores: string[] = [];
    
    // Validar cantidad
    if (!item.cantidad || item.cantidad <= 0) {
      errores.push('La cantidad debe ser mayor a 0');
    }
    
    // Validar precio unitario
    if (!item.precio_unitario || item.precio_unitario <= 0) {
      errores.push('El precio unitario debe ser mayor a 0');
    }
    
    // Validar descuento
    if (item.descuento < 0 || item.descuento > 100) {
      errores.push('El descuento debe estar entre 0 y 100');
    }
    
    // Validar descripción
    if (!item.descripcion || item.descripcion.trim().length === 0) {
      errores.push('La descripción es obligatoria');
    }
    
    // Validar unidad
    if (!item.unidad || item.unidad.trim().length === 0) {
      errores.push('La unidad es obligatoria');
    }
    
    // Validar subtotal coherente
    if (item.cantidad && item.precio_unitario) {
      const subtotalCalculado = this.calcularSubtotalItem(
        item.cantidad,
        item.precio_unitario,
        item.descuento || 0
      );
      
      if (Math.abs(item.subtotal - subtotalCalculado) > 0.01) {
        errores.push('El subtotal no coincide con el cálculo');
      }
    }
    
    return {
      valido: errores.length === 0,
      errores
    };
  }
}

// Interfaces
interface TotalesCotizacion {
  subtotal: number;
  montoIva: number;
  total: number;
  porcentajeIva: number;
  requiereFactura: boolean;
  cantidadItems: number;
}

interface CalculoUtilidad {
  costo: number;
  utilidadPorcentaje: number;
  precioVenta: number;
  margenPorcentaje: number;
  utilidadMonto: number;
}

interface ValidacionResultado {
  valido: boolean;
  errores: string[];
}
```

---

## 🗄️ Triggers de Base de Datos

### **Trigger: Calcular Subtotal de Ítem**

```sql
-- Ya existe en cotizaciones_mariadb_INT.sql
DELIMITER $$
CREATE TRIGGER trigger_calcular_subtotal_item_insert
BEFORE INSERT ON cotizacion_items
FOR EACH ROW
BEGIN
    -- Validar cantidad
    IF NEW.cantidad <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La cantidad debe ser mayor a 0';
    END IF;
    
    -- Validar precio unitario
    IF NEW.precio_unitario <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El precio unitario debe ser mayor a 0';
    END IF;
    
    -- Validar descuento
    IF NEW.descuento < 0 OR NEW.descuento > 100 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El descuento debe estar entre 0 y 100';
    END IF;
    
    -- Calcular subtotal
    SET NEW.subtotal = ROUND(
        (NEW.cantidad * NEW.precio_unitario * (1 - NEW.descuento / 100)), 
        2
    );
END$$
DELIMITER ;
```

### **Trigger: Actualizar Totales de Cotización**

```sql
-- Ya existe en cotizaciones_mariadb_INT.sql
DELIMITER $$
CREATE TRIGGER trigger_actualizar_totales_insert
AFTER INSERT ON cotizacion_items
FOR EACH ROW
BEGIN
    DECLARE nuevo_subtotal DECIMAL(12,2);
    DECLARE porcentaje_iva DECIMAL(5,2);
    DECLARE nuevo_total DECIMAL(12,2);
    DECLARE requiere_fact BOOLEAN;
    
    -- Calcular nuevo subtotal
    SELECT COALESCE(SUM(subtotal), 0) INTO nuevo_subtotal
    FROM cotizacion_items
    WHERE cotizacion_id = NEW.cotizacion_id;
    
    -- Obtener configuración
    SELECT iva, requiere_factura INTO porcentaje_iva, requiere_fact
    FROM cotizaciones
    WHERE id = NEW.cotizacion_id;
    
    -- Calcular total con IVA
    IF requiere_fact THEN
        SET nuevo_total = ROUND(nuevo_subtotal * (1 + porcentaje_iva / 100), 2);
    ELSE
        SET nuevo_total = nuevo_subtotal;
    END IF;
    
    -- Actualizar cotización
    UPDATE cotizaciones
    SET subtotal = nuevo_subtotal,
        total = nuevo_total
    WHERE id = NEW.cotizacion_id;
END$$
DELIMITER ;
```

---

## 📊 Ejemplos Completos

### **Ejemplo 1: Cotización Simple**

```
COTIZACIÓN #COT-2025-0001
Cliente: Constructora ABC
Requiere Factura: SÍ
IVA: 19%

ÍTEMS:
┌────┬─────────────────────┬──────────┬────────┬───────────┬──────────┬────────────┐
│ #  │ Descripción         │ Cantidad │ Unidad │ P.Unit    │ Desc %   │ Subtotal   │
├────┼─────────────────────┼──────────┼────────┼───────────┼──────────┼────────────┤
│ 1  │ Grúa Torre          │ 3        │ mes    │ 3,000,000 │ 10%      │ 8,100,000  │
│ 2  │ Operador            │ 90       │ día    │ 50,000    │ 0%       │ 4,500,000  │
│ 3  │ Transporte          │ 2        │ viaje  │ 150,000   │ 0%       │ 300,000    │
└────┴─────────────────────┴──────────┴────────┴───────────┴──────────┴────────────┘

CÁLCULOS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Ítem 1: 3 × 3,000,000 × (1 - 10/100) = 3 × 3,000,000 × 0.90 = 8,100,000
Ítem 2: 90 × 50,000 × (1 - 0/100) = 90 × 50,000 × 1.00 = 4,500,000
Ítem 3: 2 × 150,000 × (1 - 0/100) = 2 × 150,000 × 1.00 = 300,000

SUBTOTAL: 8,100,000 + 4,500,000 + 300,000 = 12,900,000
IVA (19%): 12,900,000 × 0.19 = 2,451,000
TOTAL: 12,900,000 + 2,451,000 = 15,351,000
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

RESUMEN:
Subtotal:    $12,900,000
IVA (19%):   $ 2,451,000
━━━━━━━━━━━━━━━━━━━━━━━━
TOTAL:       $15,351,000
```

### **Ejemplo 2: Cotización sin Factura**

```
COTIZACIÓN #COT-2025-0002
Cliente: Persona Natural
Requiere Factura: NO
IVA: 0%

ÍTEMS:
┌────┬─────────────────────┬──────────┬────────┬───────────┬──────────┬────────────┐
│ #  │ Descripción         │ Cantidad │ Unidad │ P.Unit    │ Desc %   │ Subtotal   │
├────┼─────────────────────┼──────────┼────────┼───────────┼──────────┼────────────┤
│ 1  │ Grúa Móvil          │ 5        │ día    │ 200,000   │ 15%      │ 850,000    │
└────┴─────────────────────┴──────────┴────────┴───────────┴──────────┴────────────┘

CÁLCULOS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Ítem 1: 5 × 200,000 × (1 - 15/100) = 5 × 200,000 × 0.85 = 850,000

SUBTOTAL: 850,000
IVA: 0 (sin factura)
TOTAL: 850,000
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

RESUMEN:
Subtotal:    $850,000
IVA:         $      0
━━━━━━━━━━━━━━━━━━━━━━
TOTAL:       $850,000
```

---

## ✅ Reglas de Validación

### **A Nivel de Ítem**

| Campo | Regla | Mensaje de Error |
|-------|-------|------------------|
| `cantidad` | > 0 | "La cantidad debe ser mayor a 0" |
| `precio_unitario` | > 0 | "El precio unitario debe ser mayor a 0" |
| `descuento` | ≥ 0 y ≤ 100 | "El descuento debe estar entre 0 y 100" |
| `descripcion` | No vacío | "La descripción es obligatoria" |
| `unidad` | No vacío | "La unidad es obligatoria" |
| `subtotal` | = cantidad × precio × (1 - desc/100) | "El subtotal no coincide" |

### **A Nivel de Cotización**

| Campo | Regla | Mensaje de Error |
|-------|-------|------------------|
| `items` | Mínimo 1 | "Debe tener al menos un ítem" |
| `subtotal` | = Σ(subtotales ítems) | "Error en cálculo de subtotal" |
| `total` | ≥ subtotal | "El total no puede ser menor al subtotal" |
| `iva` | ≥ 0 y ≤ 100 | "El IVA debe estar entre 0 y 100" |

---

## 🎯 Casos Especiales

### **Caso 1: Descuento 100%**

```
Cantidad: 1
Precio Unitario: $100,000
Descuento: 100%

SUBTOTAL = 1 × 100,000 × (1 - 100/100)
SUBTOTAL = 1 × 100,000 × 0
SUBTOTAL = $0

✅ Válido (ítem gratis)
```

### **Caso 2: Múltiples Decimales**

```
Cantidad: 2.5 (horas)
Precio Unitario: $33,333.33
Descuento: 7.5%

SUBTOTAL = 2.5 × 33,333.33 × (1 - 7.5/100)
SUBTOTAL = 2.5 × 33,333.33 × 0.925
SUBTOTAL = 77,083.32 (redondeado)
```

### **Caso 3: IVA Variable**

```
Algunos países permiten IVA variable:

Chile: 19%
Argentina: 21%
México: 16%

El sistema debe permitir configurar el porcentaje de IVA.
```

---

## 📋 Checklist de Implementación

### **Backend**
- [ ] Servicio de cálculos implementado
- [ ] Validaciones en cada función
- [ ] Triggers de BD funcionando
- [ ] Tests unitarios de cálculos
- [ ] Tests de validaciones
- [ ] Manejo de errores

### **Frontend**
- [ ] Cálculo automático de subtotales
- [ ] Actualización en tiempo real
- [ ] Validación de campos
- [ ] Mensajes de error claros
- [ ] Indicadores visuales
- [ ] Formato de moneda

---

**Última actualización**: 12/12/2025  
**Versión**: 1.0  
**Autor**: Sistema ERP Grúas
