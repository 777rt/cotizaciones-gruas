# 💰 Sistema de Gestión de Precios - Módulo de Cotizaciones

## 📊 Arquitectura de Precios

```
┌─────────────────────────────────────────────────────────────┐
│                    SISTEMA DE PRECIOS                        │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
    ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
    │ Precio Base  │ │ Lista Precios│ │   Precio     │
    │   (Equipo)   │ │   (Cliente)  │ │ Negociado    │
    └──────────────┘ └──────────────┘ └──────────────┘
            │               │               │
            └───────────────┼───────────────┘
                            ▼
                    ┌──────────────┐
                    │ Precio Final │
                    │ (Cotización) │
                    └──────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │ Precio Fijo  │
                    │  (Aprobada)  │
                    └──────────────┘
```

---

## 🗄️ Estructura de Base de Datos

### **1. Tabla: equipos_precios**
Precios base de equipos (venta y renta)

```sql
CREATE TABLE equipos_precios (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT(11) NOT NULL,
    
    -- Tipo de tarifa
    tipo_tarifa ENUM('venta', 'renta_dia', 'renta_semana', 'renta_mes') NOT NULL,
    
    -- Precios
    precio_base DECIMAL(12,2) NOT NULL CHECK (precio_base > 0),
    precio_minimo DECIMAL(12,2) NULL CHECK (precio_minimo >= 0), -- Precio mínimo negociable
    
    -- Costos (para cálculo de margen)
    costo_operacional DECIMAL(12,2) NULL,
    costo_mantenimiento DECIMAL(12,2) NULL,
    
    -- Vigencia
    fecha_inicio DATE NOT NULL DEFAULT (CURRENT_DATE),
    fecha_fin DATE NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_precio_equipo FOREIGN KEY (equipo_id) 
        REFERENCES equipos(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_precio_creador FOREIGN KEY (creado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_equipo_tarifa (equipo_id, tipo_tarifa),
    INDEX idx_activo (activo),
    INDEX idx_vigencia (fecha_inicio, fecha_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **2. Tabla: clientes_listas_precios**
Listas de precios personalizadas por cliente

```sql
CREATE TABLE clientes_listas_precios (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT(10) UNSIGNED NOT NULL,
    
    -- Información de la lista
    nombre VARCHAR(100) NOT NULL, -- "Lista VIP", "Contrato Anual 2025"
    descripcion TEXT NULL,
    
    -- Tipo de descuento/ajuste
    tipo_ajuste ENUM('porcentaje', 'monto_fijo', 'precio_especial') NOT NULL,
    
    -- Aplicación
    aplica_a ENUM('todos', 'categoria', 'equipo_especifico') NOT NULL DEFAULT 'todos',
    categoria_equipo VARCHAR(50) NULL, -- Si aplica_a = 'categoria'
    
    -- Descuento general (si aplica_a = 'todos')
    descuento_porcentaje DECIMAL(5,2) NULL CHECK (descuento_porcentaje >= 0 AND descuento_porcentaje <= 100),
    descuento_monto DECIMAL(12,2) NULL,
    
    -- Prioridad (si hay múltiples listas)
    prioridad INT NOT NULL DEFAULT 1,
    
    -- Vigencia
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_lista_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_lista_creador FOREIGN KEY (creado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_cliente (cliente_id),
    INDEX idx_activo (activo),
    INDEX idx_vigencia (fecha_inicio, fecha_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **3. Tabla: clientes_precios_especificos**
Precios específicos por equipo para un cliente

```sql
CREATE TABLE clientes_precios_especificos (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    lista_precios_id INT(11) NOT NULL,
    equipo_id INT(11) NOT NULL,
    tipo_tarifa ENUM('venta', 'renta_dia', 'renta_semana', 'renta_mes') NOT NULL,
    
    -- Precio especial
    precio_especial DECIMAL(12,2) NOT NULL CHECK (precio_especial > 0),
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_precio_esp_lista FOREIGN KEY (lista_precios_id) 
        REFERENCES clientes_listas_precios(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_precio_esp_equipo FOREIGN KEY (equipo_id) 
        REFERENCES equipos(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT uq_lista_equipo_tarifa UNIQUE (lista_precios_id, equipo_id, tipo_tarifa),
    
    -- Índices
    INDEX idx_lista (lista_precios_id),
    INDEX idx_equipo (equipo_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **4. Actualización de tabla: cotizacion_items**
Agregar campos de precios

```sql
-- Agregar columnas a la tabla existente
ALTER TABLE cotizacion_items
ADD COLUMN tipo_tarifa ENUM('venta', 'renta_dia', 'renta_semana', 'renta_mes', 'servicio', 'otro') NOT NULL DEFAULT 'servicio' AFTER tipo,
ADD COLUMN precio_base_original DECIMAL(12,2) NULL COMMENT 'Precio base del equipo al momento de cotizar',
ADD COLUMN precio_lista_cliente DECIMAL(12,2) NULL COMMENT 'Precio según lista del cliente',
ADD COLUMN motivo_ajuste VARCHAR(255) NULL COMMENT 'Motivo de ajuste de precio',
ADD COLUMN margen_utilidad DECIMAL(5,2) NULL COMMENT 'Margen de utilidad calculado',
ADD COLUMN precio_bloqueado BOOLEAN NOT NULL DEFAULT false COMMENT 'Si está bloqueado al aprobar cotización',
ADD COLUMN fecha_bloqueo TIMESTAMP NULL COMMENT 'Fecha en que se bloqueó el precio';

-- Índice para búsquedas por tipo de tarifa
CREATE INDEX idx_items_tipo_tarifa ON cotizacion_items(tipo_tarifa);
```

---

## 🔄 Flujo de Cálculo de Precios

### **Paso 1: Selección de Equipo**

```typescript
// Al seleccionar un equipo en la cotización
async obtenerPrecioEquipo(
  equipoId: number,
  clienteId: number,
  tipoTarifa: TipoTarifa
): Promise<PrecioCalculado> {
  
  // 1. Obtener precio base del equipo
  const precioBase = await this.obtenerPrecioBase(equipoId, tipoTarifa);
  
  // 2. Verificar si el cliente tiene lista de precios
  const precioLista = await this.obtenerPrecioListaCliente(
    clienteId, 
    equipoId, 
    tipoTarifa
  );
  
  // 3. Calcular precio sugerido
  const precioSugerido = precioLista || precioBase.precio_base;
  
  // 4. Calcular margen de negociación
  const margenNegociacion = {
    minimo: precioBase.precio_minimo,
    maximo: precioBase.precio_base * 1.5, // 50% sobre precio base
    sugerido: precioSugerido
  };
  
  return {
    precio_base_original: precioBase.precio_base,
    precio_lista_cliente: precioLista,
    precio_sugerido: precioSugerido,
    precio_minimo: precioBase.precio_minimo,
    precio_maximo: margenNegociacion.maximo,
    costo_operacional: precioBase.costo_operacional,
    puede_negociar: true
  };
}
```

### **Paso 2: Aplicación de Lista de Precios**

```typescript
async obtenerPrecioListaCliente(
  clienteId: number,
  equipoId: number,
  tipoTarifa: TipoTarifa
): Promise<number | null> {
  
  // 1. Buscar precio específico para este equipo
  const precioEspecifico = await this.prisma.clientesPreciosEspecificos.findFirst({
    where: {
      lista_precios: {
        cliente_id: clienteId,
        activo: true,
        fecha_inicio: { lte: new Date() },
        OR: [
          { fecha_fin: null },
          { fecha_fin: { gte: new Date() } }
        ]
      },
      equipo_id: equipoId,
      tipo_tarifa: tipoTarifa
    },
    include: {
      lista_precios: true
    },
    orderBy: {
      lista_precios: { prioridad: 'desc' }
    }
  });
  
  if (precioEspecifico) {
    return precioEspecifico.precio_especial;
  }
  
  // 2. Buscar lista de precios general del cliente
  const listaGeneral = await this.prisma.clientesListasPrecios.findFirst({
    where: {
      cliente_id: clienteId,
      activo: true,
      aplica_a: 'todos',
      fecha_inicio: { lte: new Date() },
      OR: [
        { fecha_fin: null },
        { fecha_fin: { gte: new Date() } }
      ]
    },
    orderBy: { prioridad: 'desc' }
  });
  
  if (listaGeneral) {
    const precioBase = await this.obtenerPrecioBase(equipoId, tipoTarifa);
    
    if (listaGeneral.tipo_ajuste === 'porcentaje') {
      const descuento = listaGeneral.descuento_porcentaje / 100;
      return precioBase.precio_base * (1 - descuento);
    }
    
    if (listaGeneral.tipo_ajuste === 'monto_fijo') {
      return precioBase.precio_base - listaGeneral.descuento_monto;
    }
  }
  
  // 3. No hay lista de precios, retornar null
  return null;
}
```

### **Paso 3: Negociación de Precio**

```typescript
async ajustarPrecioItem(
  itemId: number,
  nuevoPrecio: number,
  motivoAjuste: string,
  usuarioId: number
): Promise<CotizacionItem> {
  
  const item = await this.findOne(itemId);
  const cotizacion = await this.cotizacionesService.findOne(item.cotizacion_id);
  
  // 1. Validar que la cotización esté en estado editable
  if (!['borrador', 'revision'].includes(cotizacion.estado)) {
    throw new BadRequestException(
      'No se puede modificar precio en estado ' + cotizacion.estado
    );
  }
  
  // 2. Validar permisos del usuario
  const usuario = await this.usuariosService.findOne(usuarioId);
  const puedeNegociar = this.validarPermisoNegociacion(
    usuario.rol,
    item.precio_base_original,
    nuevoPrecio
  );
  
  if (!puedeNegociar) {
    throw new ForbiddenException(
      'No tienes permisos para ajustar el precio a ese nivel'
    );
  }
  
  // 3. Validar que el precio esté dentro del rango permitido
  if (nuevoPrecio < item.precio_minimo) {
    throw new BadRequestException(
      `El precio no puede ser menor a ${item.precio_minimo}`
    );
  }
  
  // 4. Calcular nuevo margen de utilidad
  const margen = this.calcularMargen(
    item.costo_operacional,
    nuevoPrecio
  );
  
  // 5. Actualizar item
  const itemActualizado = await this.prisma.cotizacionItems.update({
    where: { id: itemId },
    data: {
      precio_unitario: nuevoPrecio,
      motivo_ajuste: motivoAjuste,
      margen_utilidad: margen
    }
  });
  
  // 6. Registrar en historial
  await this.historialService.registrar({
    cotizacion_id: cotizacion.id,
    accion: 'modificacion',
    descripcion: `Precio ajustado de ${item.precio_unitario} a ${nuevoPrecio}`,
    comentario: motivoAjuste,
    campos_modificados: {
      precio_unitario: {
        anterior: item.precio_unitario,
        nuevo: nuevoPrecio
      }
    },
    realizado_por_id: usuarioId
  });
  
  return itemActualizado;
}
```

### **Paso 4: Bloqueo de Precio al Aprobar**

```typescript
async bloquearPreciosCotizacion(cotizacionId: number): Promise<void> {
  
  // 1. Obtener todos los ítems de la cotización
  const items = await this.prisma.cotizacionItems.findMany({
    where: { cotizacion_id: cotizacionId }
  });
  
  // 2. Bloquear precio de cada ítem
  await this.prisma.cotizacionItems.updateMany({
    where: { cotizacion_id: cotizacionId },
    data: {
      precio_bloqueado: true,
      fecha_bloqueo: new Date()
    }
  });
  
  // 3. Crear snapshot de precios en versiones
  await this.versionesService.crear({
    cotizacion_id: cotizacionId,
    numero_version: await this.obtenerSiguienteVersion(cotizacionId),
    motivo: 'Bloqueo de precios al aprobar',
    descripcion_cambios: 'Precios fijados para facturación',
    datos_cotizacion: await this.obtenerDatosCotizacion(cotizacionId),
    items_cotizacion: items
  });
  
  // 4. Registrar en historial
  await this.historialService.registrar({
    cotizacion_id: cotizacionId,
    accion: 'aprobacion',
    descripcion: 'Precios bloqueados al aprobar cotización',
    comentario: `${items.length} ítems con precios fijados`
  });
}
```

---

## 🔗 Vinculación de Ítems con Equipos

### **Tipos de Ítems**

```typescript
enum TipoItem {
  EQUIPO = 'equipo',           // Vinculado a un equipo específico
  SERVICIO = 'servicio',       // Servicio sin equipo (ej: transporte)
  PRODUCTO = 'producto',       // Producto sin equipo (ej: repuestos)
  MANO_OBRA = 'mano_obra',    // Mano de obra
  OTRO = 'otro'               // Otros conceptos
}
```

### **Estructura de Ítem**

```typescript
interface CotizacionItem {
  id: number;
  cotizacion_id: number;
  
  // Vinculación con equipo (OPCIONAL)
  equipo_id: number | null;  // NULL si no está vinculado a equipo
  tipo: TipoItem;
  tipo_tarifa: TipoTarifa | null; // NULL si no es equipo
  
  // Descripción
  descripcion: string;
  especificaciones: string | null;
  
  // Precios
  precio_base_original: number | null;  // Solo si es equipo
  precio_lista_cliente: number | null;  // Solo si cliente tiene lista
  precio_unitario: number;              // Precio final
  precio_minimo: number | null;         // Precio mínimo negociable
  
  // Cantidades
  unidad: string; // 'día', 'mes', 'unidad', etc.
  cantidad: number;
  descuento: number;
  subtotal: number;
  
  // Negociación
  motivo_ajuste: string | null;
  margen_utilidad: number | null;
  
  // Bloqueo
  precio_bloqueado: boolean;
  fecha_bloqueo: Date | null;
}
```

### **Ejemplo: Agregar Ítem con Equipo**

```typescript
async agregarItemEquipo(
  cotizacionId: number,
  equipoId: number,
  tipoTarifa: TipoTarifa,
  cantidad: number,
  usuarioId: number
): Promise<CotizacionItem> {
  
  const cotizacion = await this.cotizacionesService.findOne(cotizacionId);
  const equipo = await this.equiposService.findOne(equipoId);
  
  // 1. Obtener precio calculado
  const precioCalculado = await this.obtenerPrecioEquipo(
    equipoId,
    cotizacion.cliente_id,
    tipoTarifa
  );
  
  // 2. Generar descripción automática
  const descripcion = this.generarDescripcionEquipo(equipo, tipoTarifa);
  
  // 3. Crear ítem
  const item = await this.prisma.cotizacionItems.create({
    data: {
      cotizacion_id: cotizacionId,
      equipo_id: equipoId,
      tipo: 'equipo',
      tipo_tarifa: tipoTarifa,
      
      descripcion: descripcion,
      especificaciones: equipo.descripcion,
      
      unidad: this.obtenerUnidadPorTarifa(tipoTarifa),
      cantidad: cantidad,
      
      precio_base_original: precioCalculado.precio_base_original,
      precio_lista_cliente: precioCalculado.precio_lista_cliente,
      precio_unitario: precioCalculado.precio_sugerido,
      precio_minimo: precioCalculado.precio_minimo,
      
      descuento: 0,
      incluye_iva: false,
      
      orden: await this.obtenerSiguienteOrden(cotizacionId)
    }
  });
  
  // 4. Registrar en historial
  await this.historialService.registrar({
    cotizacion_id: cotizacionId,
    accion: 'modificacion',
    descripcion: `Agregado equipo: ${equipo.nombre}`,
    realizado_por_id: usuarioId
  });
  
  return item;
}

private generarDescripcionEquipo(
  equipo: Equipo,
  tipoTarifa: TipoTarifa
): string {
  const tipoTexto = {
    venta: 'Venta',
    renta_dia: 'Arriendo por día',
    renta_semana: 'Arriendo por semana',
    renta_mes: 'Arriendo mensual'
  };
  
  return `${tipoTexto[tipoTarifa]} - ${equipo.nombre} (${equipo.tipo})`;
}

private obtenerUnidadPorTarifa(tipoTarifa: TipoTarifa): string {
  const unidades = {
    venta: 'unidad',
    renta_dia: 'día',
    renta_semana: 'semana',
    renta_mes: 'mes'
  };
  
  return unidades[tipoTarifa];
}
```

### **Ejemplo: Agregar Ítem sin Equipo (Servicio)**

```typescript
async agregarItemServicio(
  cotizacionId: number,
  descripcion: string,
  precioUnitario: number,
  cantidad: number,
  unidad: string,
  usuarioId: number
): Promise<CotizacionItem> {
  
  // Crear ítem sin vinculación a equipo
  const item = await this.prisma.cotizacionItems.create({
    data: {
      cotizacion_id: cotizacionId,
      equipo_id: null,  // No vinculado a equipo
      tipo: 'servicio',
      tipo_tarifa: null,
      
      descripcion: descripcion,
      unidad: unidad,
      cantidad: cantidad,
      precio_unitario: precioUnitario,
      
      // Campos de precio de equipo quedan en NULL
      precio_base_original: null,
      precio_lista_cliente: null,
      precio_minimo: null,
      
      descuento: 0,
      incluye_iva: false,
      
      orden: await this.obtenerSiguienteOrden(cotizacionId)
    }
  });
  
  return item;
}
```

---

## 🎯 Reglas de Negociación por Rol

### **Matriz de Permisos de Negociación**

```typescript
interface Reglasnegociacion {
  rol: RolUsuario;
  puede_modificar_precio: boolean;
  descuento_maximo: number; // Porcentaje
  puede_bajar_de_minimo: boolean;
  requiere_aprobacion: boolean;
}

const REGLAS_NEGOCIACION: ReglasNegociacion[] = [
  {
    rol: 'comercial',
    puede_modificar_precio: true,
    descuento_maximo: 10, // Hasta 10% de descuento
    puede_bajar_de_minimo: false,
    requiere_aprobacion: false
  },
  {
    rol: 'oficina_tecnica',
    puede_modificar_precio: true,
    descuento_maximo: 25, // Hasta 25% de descuento
    puede_bajar_de_minimo: false,
    requiere_aprobacion: false
  },
  {
    rol: 'finanzas_contabilidad',
    puede_modificar_precio: true,
    descuento_maximo: 50, // Hasta 50% de descuento
    puede_bajar_de_minimo: true,
    requiere_aprobacion: false
  },
  {
    rol: 'administrador',
    puede_modificar_precio: true,
    descuento_maximo: 100, // Sin límite
    puede_bajar_de_minimo: true,
    requiere_aprobacion: false
  }
];

function validarPermisoNegociacion(
  rol: RolUsuario,
  precioBase: number,
  nuevoPrecio: number
): boolean {
  const reglas = REGLAS_NEGOCIACION.find(r => r.rol === rol);
  if (!reglas || !reglas.puede_modificar_precio) {
    return false;
  }
  
  const descuento = ((precioBase - nuevoPrecio) / precioBase) * 100;
  
  if (descuento > reglas.descuento_maximo) {
    return false;
  }
  
  return true;
}
```

---

## 📊 Cálculo de Márgenes

### **Fórmulas de Margen**

```typescript
interface CalculoMargen {
  costo_total: number;
  precio_venta: number;
  margen_bruto: number;      // En monto
  margen_porcentaje: number; // En porcentaje
  markup: number;            // Markup sobre costo
}

function calcularMargen(
  costoOperacional: number,
  costoMantenimiento: number,
  precioVenta: number
): CalculoMargen {
  
  const costoTotal = costoOperacional + costoMantenimiento;
  const margenBruto = precioVenta - costoTotal;
  const margenPorcentaje = (margenBruto / precioVenta) * 100;
  const markup = (margenBruto / costoTotal) * 100;
  
  return {
    costo_total: costoTotal,
    precio_venta: precioVenta,
    margen_bruto: margenBruto,
    margen_porcentaje: margenPorcentaje,
    markup: markup
  };
}

// Ejemplo de uso
const margen = calcularMargen(
  50000,  // Costo operacional
  10000,  // Costo mantenimiento
  100000  // Precio de venta
);

console.log(`Margen: ${margen.margen_porcentaje.toFixed(2)}%`);
// Output: Margen: 40.00%
```

### **Alertas de Margen Bajo**

```typescript
function validarMargenMinimo(
  margen: CalculoMargen,
  margenMinimoRequerido: number = 20
): { valido: boolean; mensaje: string } {
  
  if (margen.margen_porcentaje < margenMinimoRequerido) {
    return {
      valido: false,
      mensaje: `Margen de ${margen.margen_porcentaje.toFixed(2)}% está por debajo del mínimo requerido (${margenMinimoRequerido}%)`
    };
  }
  
  return {
    valido: true,
    mensaje: 'Margen aceptable'
  };
}
```

---

## 🔒 Fijación de Precios al Aprobar

### **Proceso de Bloqueo**

```typescript
// Trigger en cambio de estado a APROBADA
async onCotizacionAprobada(cotizacion: Cotizacion): Promise<void> {
  
  // 1. Bloquear precios de todos los ítems
  await this.bloquearPreciosCotizacion(cotizacion.id);
  
  // 2. Crear snapshot inmutable
  const snapshot = await this.crearSnapshotPrecios(cotizacion.id);
  
  // 3. Marcar cotización como "precios bloqueados"
  await this.prisma.cotizaciones.update({
    where: { id: cotizacion.id },
    data: {
      precios_bloqueados: true,
      fecha_bloqueo_precios: new Date()
    }
  });
  
  // 4. Notificar a facturación
  await this.notificacionesService.enviar({
    tipo: 'cotizacion_aprobada_precios_fijos',
    destinatarios: ['facturacion'],
    datos: {
      cotizacion_id: cotizacion.id,
      codigo: cotizacion.codigo,
      total: cotizacion.total,
      snapshot_id: snapshot.id
    }
  });
}
```

### **Uso de Precios Bloqueados en Facturación**

```typescript
async crearFacturaDesdeC otizacion(
  cotizacionId: number
): Promise<Factura> {
  
  const cotizacion = await this.cotizacionesService.findOne(cotizacionId);
  
  // Validar que los precios estén bloqueados
  if (!cotizacion.precios_bloqueados) {
    throw new BadRequestException(
      'La cotización debe estar aprobada para generar factura'
    );
  }
  
  // Obtener ítems con precios bloqueados
  const items = await this.prisma.cotizacionItems.findMany({
    where: { 
      cotizacion_id: cotizacionId,
      precio_bloqueado: true
    }
  });
  
  // Crear factura con los mismos precios
  const factura = await this.prisma.facturas.create({
    data: {
      cotizacion_id: cotizacionId,
      cliente_id: cotizacion.cliente_id,
      subtotal: cotizacion.subtotal,
      iva: cotizacion.iva,
      total: cotizacion.total,
      
      // Copiar ítems con precios fijos
      items: {
        create: items.map(item => ({
          descripcion: item.descripcion,
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario, // Precio bloqueado
          descuento: item.descuento,
          subtotal: item.subtotal
        }))
      }
    }
  });
  
  return factura;
}
```

---

## 📋 Casos de Uso Completos

### **Caso 1: Cotización con Equipo y Lista de Precios**

```typescript
// Cliente VIP tiene 15% de descuento en todos los equipos
const cotizacion = await crearCotizacion({
  cliente_id: 123, // Cliente VIP
  creado_por_id: 456
});

// Agregar grúa torre
const item1 = await agregarItemEquipo(
  cotizacion.id,
  equipoId: 789,
  tipoTarifa: 'renta_mes',
  cantidad: 3 // 3 meses
);

// Precio calculado:
// - Precio base: $1,000,000/mes
// - Lista cliente VIP: -15% = $850,000/mes
// - Subtotal: $850,000 × 3 = $2,550,000
```

### **Caso 2: Negociación de Precio**

```typescript
// Comercial intenta dar 20% de descuento (excede su límite de 10%)
try {
  await ajustarPrecioItem(
    itemId: item1.id,
    nuevoPrecio: 800000, // 20% menos
    motivoAjuste: 'Cliente solicita descuento por volumen',
    usuarioId: comercialId
  );
} catch (error) {
  // Error: No tienes permisos para ajustar el precio a ese nivel
}

// Jefe de oficina técnica aprueba el descuento (puede hasta 25%)
await ajustarPrecioItem(
  itemId: item1.id,
  nuevoPrecio: 800000,
  motivoAjuste: 'Aprobado por jefe - Cliente frecuente',
  usuarioId: jefeId
);
// ✅ Éxito
```

### **Caso 3: Cotización Mixta (Equipos + Servicios)**

```typescript
// Agregar equipo
await agregarItemEquipo(
  cotizacionId,
  equipoId: 100,
  tipoTarifa: 'renta_dia',
  cantidad: 30
);

// Agregar servicio de transporte (sin equipo)
await agregarItemServicio(
  cotizacionId,
  descripcion: 'Transporte de equipo a obra',
  precioUnitario: 150000,
  cantidad: 2,
  unidad: 'viaje'
);

// Agregar mano de obra (sin equipo)
await agregarItemServicio(
  cotizacionId,
  descripcion: 'Operador especializado',
  precioUnitario: 50000,
  cantidad: 30,
  unidad: 'día'
);
```

---

## 🎨 UI/UX Recomendaciones

### **Selector de Equipo con Precios**

```html
<div class="item-selector">
  <mat-form-field>
    <mat-label>Seleccionar Equipo</mat-label>
    <mat-select [(ngModel)]="equipoSeleccionado" (selectionChange)="onEquipoChange()">
      <mat-option *ngFor="let equipo of equipos" [value]="equipo">
        {{ equipo.nombre }}
        <span class="precio-badge">
          {{ equipo.precio_sugerido | currency }}
        </span>
      </mat-option>
    </mat-select>
  </mat-form-field>
  
  <!-- Información de precio -->
  <div class="precio-info" *ngIf="precioCalculado">
    <div class="precio-row">
      <span>Precio base:</span>
      <span>{{ precioCalculado.precio_base_original | currency }}</span>
    </div>
    
    <div class="precio-row descuento" *ngIf="precioCalculado.precio_lista_cliente">
      <span>Precio lista cliente:</span>
      <span class="verde">{{ precioCalculado.precio_lista_cliente | currency }}</span>
    </div>
    
    <div class="precio-row">
      <span>Precio sugerido:</span>
      <strong>{{ precioCalculado.precio_sugerido | currency }}</strong>
    </div>
    
    <div class="rango-negociacion">
      <small>Rango negociable: {{ precioCalculado.precio_minimo | currency }} - {{ precioCalculado.precio_maximo | currency }}</small>
    </div>
  </div>
</div>
```

### **Editor de Precio con Validación**

```html
<div class="precio-editor">
  <mat-form-field>
    <mat-label>Precio Unitario</mat-label>
    <input matInput type="number" 
           [(ngModel)]="item.precio_unitario"
           [min]="item.precio_minimo"
           [max]="item.precio_maximo"
           (change)="onPrecioChange()">
    <mat-hint *ngIf="margenCalculado">
      Margen: {{ margenCalculado.margen_porcentaje | number:'1.2-2' }}%
    </mat-hint>
    <mat-error *ngIf="precioFueraDeRango">
      Precio fuera del rango permitido
    </mat-error>
  </mat-form-field>
  
  <!-- Alerta de margen bajo -->
  <mat-card class="alerta-margen" *ngIf="margenBajo">
    <mat-icon color="warn">warning</mat-icon>
    <span>Margen por debajo del mínimo requerido (20%)</span>
  </mat-card>
  
  <!-- Campo de motivo si se ajusta precio -->
  <mat-form-field *ngIf="precioAjustado">
    <mat-label>Motivo del ajuste</mat-label>
    <textarea matInput [(ngModel)]="item.motivo_ajuste" required></textarea>
  </mat-form-field>
</div>
```

### **Indicador de Precio Bloqueado**

```html
<div class="item-row" [class.bloqueado]="item.precio_bloqueado">
  <div class="item-info">
    <h4>{{ item.descripcion }}</h4>
    <span class="precio">{{ item.precio_unitario | currency }}</span>
    
    <!-- Badge de precio bloqueado -->
    <mat-chip *ngIf="item.precio_bloqueado" color="primary">
      <mat-icon>lock</mat-icon>
      Precio fijo
    </mat-chip>
  </div>
  
  <!-- Tooltip con info de bloqueo -->
  <mat-icon *ngIf="item.precio_bloqueado" 
            matTooltip="Precio bloqueado el {{ item.fecha_bloqueo | date }}. No se puede modificar.">
    info
  </mat-icon>
</div>
```

---

## 📊 Reportes y Análisis

### **Reporte de Márgenes**

```sql
-- Análisis de márgenes por cotización
SELECT 
    c.codigo,
    c.estado,
    cl.nombre_fantasia AS cliente,
    COUNT(ci.id) AS total_items,
    SUM(ci.subtotal) AS subtotal,
    AVG(ci.margen_utilidad) AS margen_promedio,
    MIN(ci.margen_utilidad) AS margen_minimo,
    MAX(ci.margen_utilidad) AS margen_maximo
FROM cotizaciones c
INNER JOIN cotizacion_items ci ON c.id = ci.cotizacion_id
INNER JOIN clientes cl ON c.cliente_id = cl.id
WHERE c.deleted_at IS NULL
GROUP BY c.id
ORDER BY margen_promedio ASC;
```

### **Reporte de Negociaciones**

```sql
-- Ítems con precio ajustado
SELECT 
    c.codigo AS cotizacion,
    ci.descripcion,
    ci.precio_base_original,
    ci.precio_unitario,
    ((ci.precio_base_original - ci.precio_unitario) / ci.precio_base_original * 100) AS descuento_porcentaje,
    ci.motivo_ajuste,
    u.nombre AS ajustado_por
FROM cotizacion_items ci
INNER JOIN cotizaciones c ON ci.cotizacion_id = c.id
INNER JOIN usuarios u ON c.creado_por_id = u.id
WHERE ci.motivo_ajuste IS NOT NULL
ORDER BY descuento_porcentaje DESC;
```

---

**Última actualización**: 12/12/2025  
**Versión**: 1.0  
**Autor**: Sistema ERP Grúas
