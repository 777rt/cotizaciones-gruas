# 🎨 Diseño de Interfaz - Módulo de Cotizaciones

## 📐 Wireframes y Especificaciones

---

## 1️⃣ Vista de Lista de Cotizaciones

### **Wireframe**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🏗️ ERP Grúas                                    👤 Usuario    🔔 [3]    ⚙️  │
├─────────────────────────────────────────────────────────────────────────────┤
│ 📋 Sidebar                                                                   │
│ ├─ Dashboard                                                                 │
│ ├─ Clientes                                                                  │
│ ├─ Equipos                                                                   │
│ ├─ ► Cotizaciones ◄                                                         │
│ ├─ Facturación                                                               │
│ └─ Reportes                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  COTIZACIONES                                    [+ Nueva Cotización]       │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 🔍 Buscar por código, cliente...                                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  Filtros:                                                                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │
│  │ Estado    ▼  │ │ Cliente   ▼  │ │ Vendedor  ▼  │ │ Fecha     ▼  │      │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘      │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ [Todas] [Borrador] [Pendiente] [Aprobada] [Rechazada] [Vencida]    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Código      │ Cliente          │ Total      │ Estado    │ Acciones  │   │
│  ├─────────────┼──────────────────┼────────────┼───────────┼───────────┤   │
│  │ COT-2025-   │ Constructora ABC │ $15,351,000│ [Pendiente│ 👁️ ✏️ 📄  │   │
│  │ 0001        │ RUT: 12.345.678-9│            │  ⏳]      │ 🗑️        │   │
│  │ 12/12/2025  │ Juan Pérez       │            │           │           │   │
│  ├─────────────┼──────────────────┼────────────┼───────────┼───────────┤   │
│  │ COT-2025-   │ Minera XYZ       │ $8,500,000 │ [Aprobada │ 👁️ 📄 📧  │   │
│  │ 0002        │ RUT: 98.765.432-1│            │  ✅]      │           │   │
│  │ 11/12/2025  │ María González   │            │           │           │   │
│  ├─────────────┼──────────────────┼────────────┼───────────┼───────────┤   │
│  │ COT-2025-   │ Empresa 123      │ $3,200,000 │ [Borrador │ 👁️ ✏️ 🗑️  │   │
│  │ 0003        │ RUT: 11.222.333-4│            │  📝]      │           │   │
│  │ 10/12/2025  │ Pedro Soto       │            │           │           │   │
│  └─────────────┴──────────────────┴────────────┴───────────┴───────────┘   │
│                                                                              │
│  Mostrando 1-10 de 45 cotizaciones              [◄] [1] [2] [3] [4] [►]    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### **Componentes Clave**

#### **Barra de Búsqueda**
```html
<mat-form-field appearance="outline" class="search-field">
  <mat-icon matPrefix>search</mat-icon>
  <input matInput 
         placeholder="Buscar por código, cliente, RUT..."
         [(ngModel)]="searchTerm"
         (input)="onSearch()">
  <button mat-icon-button matSuffix *ngIf="searchTerm" (click)="clearSearch()">
    <mat-icon>close</mat-icon>
  </button>
</mat-form-field>
```

#### **Filtros**
```html
<div class="filtros-container">
  <mat-form-field appearance="outline">
    <mat-label>Estado</mat-label>
    <mat-select [(ngModel)]="filtros.estado" (selectionChange)="aplicarFiltros()">
      <mat-option value="">Todos</mat-option>
      <mat-option value="borrador">Borrador</mat-option>
      <mat-option value="pendiente">Pendiente</mat-option>
      <mat-option value="aprobada">Aprobada</mat-option>
      <mat-option value="rechazada">Rechazada</mat-option>
      <mat-option value="vencida">Vencida</mat-option>
    </mat-select>
  </mat-form-field>
  
  <mat-form-field appearance="outline">
    <mat-label>Cliente</mat-label>
    <mat-select [(ngModel)]="filtros.cliente_id" (selectionChange)="aplicarFiltros()">
      <mat-option value="">Todos</mat-option>
      <mat-option *ngFor="let cliente of clientes" [value]="cliente.id">
        {{ cliente.nombre_fantasia }}
      </mat-option>
    </mat-select>
  </mat-form-field>
  
  <mat-form-field appearance="outline">
    <mat-label>Vendedor</mat-label>
    <mat-select [(ngModel)]="filtros.vendedor_id" (selectionChange)="aplicarFiltros()">
      <mat-option value="">Todos</mat-option>
      <mat-option *ngFor="let vendedor of vendedores" [value]="vendedor.id">
        {{ vendedor.nombre }}
      </mat-option>
    </mat-select>
  </mat-form-field>
  
  <mat-form-field appearance="outline">
    <mat-label>Rango de Fechas</mat-label>
    <mat-date-range-input [rangePicker]="picker">
      <input matStartDate [(ngModel)]="filtros.fecha_desde" placeholder="Desde">
      <input matEndDate [(ngModel)]="filtros.fecha_hasta" placeholder="Hasta">
    </mat-date-range-input>
    <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
    <mat-date-range-picker #picker></mat-date-range-picker>
  </mat-form-field>
</div>
```

#### **Chips de Estado Rápido**
```html
<mat-chip-listbox [(ngModel)]="estadoSeleccionado" (change)="filtrarPorEstado()">
  <mat-chip-option value="">Todas</mat-chip-option>
  <mat-chip-option value="borrador">
    <mat-icon>edit</mat-icon> Borrador
  </mat-chip-option>
  <mat-chip-option value="pendiente">
    <mat-icon>schedule</mat-icon> Pendiente
  </mat-chip-option>
  <mat-chip-option value="aprobada">
    <mat-icon>check_circle</mat-icon> Aprobada
  </mat-chip-option>
  <mat-chip-option value="rechazada">
    <mat-icon>cancel</mat-icon> Rechazada
  </mat-chip-option>
  <mat-chip-option value="vencida">
    <mat-icon>event_busy</mat-icon> Vencida
  </mat-chip-option>
</mat-chip-listbox>
```

#### **Tabla de Cotizaciones**
```html
<table mat-table [dataSource]="cotizaciones" class="cotizaciones-table">
  
  <!-- Columna Código -->
  <ng-container matColumnDef="codigo">
    <th mat-header-cell *matHeaderCellDef>Código</th>
    <td mat-cell *matCellDef="let cotizacion">
      <div class="codigo-cell">
        <strong>{{ cotizacion.codigo }}</strong>
        <small>{{ cotizacion.fecha_emision | date:'dd/MM/yyyy' }}</small>
      </div>
    </td>
  </ng-container>
  
  <!-- Columna Cliente -->
  <ng-container matColumnDef="cliente">
    <th mat-header-cell *matHeaderCellDef>Cliente</th>
    <td mat-cell *matCellDef="let cotizacion">
      <div class="cliente-cell">
        <strong>{{ cotizacion.cliente.nombre_fantasia }}</strong>
        <small>RUT: {{ cotizacion.cliente.rut }}</small>
        <small>{{ cotizacion.creador.nombre }}</small>
      </div>
    </td>
  </ng-container>
  
  <!-- Columna Total -->
  <ng-container matColumnDef="total">
    <th mat-header-cell *matHeaderCellDef>Total</th>
    <td mat-cell *matCellDef="let cotizacion">
      <strong>{{ cotizacion.total | currency:'CLP':'symbol-narrow' }}</strong>
    </td>
  </ng-container>
  
  <!-- Columna Estado -->
  <ng-container matColumnDef="estado">
    <th mat-header-cell *matHeaderCellDef>Estado</th>
    <td mat-cell *matCellDef="let cotizacion">
      <mat-chip [class]="'estado-' + cotizacion.estado">
        <mat-icon>{{ getEstadoIcon(cotizacion.estado) }}</mat-icon>
        {{ getEstadoLabel(cotizacion.estado) }}
      </mat-chip>
    </td>
  </ng-container>
  
  <!-- Columna Acciones -->
  <ng-container matColumnDef="acciones">
    <th mat-header-cell *matHeaderCellDef>Acciones</th>
    <td mat-cell *matCellDef="let cotizacion">
      <button mat-icon-button [matMenuTriggerFor]="menu">
        <mat-icon>more_vert</mat-icon>
      </button>
      <mat-menu #menu="matMenu">
        <button mat-menu-item (click)="verDetalle(cotizacion)">
          <mat-icon>visibility</mat-icon>
          <span>Ver Detalle</span>
        </button>
        <button mat-menu-item (click)="editar(cotizacion)" 
                *ngIf="puedeEditar(cotizacion)">
          <mat-icon>edit</mat-icon>
          <span>Editar</span>
        </button>
        <button mat-menu-item (click)="generarPdf(cotizacion)">
          <mat-icon>picture_as_pdf</mat-icon>
          <span>Generar PDF</span>
        </button>
        <button mat-menu-item (click)="generarExcel(cotizacion)">
          <mat-icon>table_chart</mat-icon>
          <span>Exportar Excel</span>
        </button>
        <button mat-menu-item (click)="compartir(cotizacion)">
          <mat-icon>share</mat-icon>
          <span>Compartir</span>
        </button>
        <mat-divider></mat-divider>
        <button mat-menu-item (click)="eliminar(cotizacion)" 
                *ngIf="puedeEliminar(cotizacion)"
                class="delete-action">
          <mat-icon color="warn">delete</mat-icon>
          <span>Eliminar</span>
        </button>
      </mat-menu>
    </td>
  </ng-container>
  
  <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
  <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
</table>

<mat-paginator [length]="totalCotizaciones"
               [pageSize]="10"
               [pageSizeOptions]="[10, 25, 50, 100]">
</mat-paginator>
```

---

## 2️⃣ Formulario de Creación/Edición

### **Wireframe**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ← Volver a Lista          NUEVA COTIZACIÓN                    [Guardar] [X] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─ PASO 1: DATOS BÁSICOS ──────────────────────────────────────────────┐  │
│  │                                                                        │  │
│  │  Cliente *                     Fecha Emisión *    Fecha Vigencia *    │  │
│  │  ┌──────────────────────┐     ┌──────────────┐   ┌──────────────┐    │  │
│  │  │ Seleccionar...    ▼  │     │ 12/12/2025   │   │ 12/01/2026   │    │  │
│  │  └──────────────────────┘     └──────────────┘   └──────────────┘    │  │
│  │                                                                        │  │
│  │  Obra/Proyecto                 Requiere Factura   IVA (%)             │  │
│  │  ┌──────────────────────┐     ┌──────────────┐   ┌──────────────┐    │  │
│  │  │ Opcional...       ▼  │     │ ☑ Sí         │   │ 19           │    │  │
│  │  └──────────────────────┘     └──────────────┘   └──────────────┘    │  │
│  │                                                                        │  │
│  │  Etiqueta Interna              Responsable Firma                      │  │
│  │  ┌──────────────────────┐     ┌──────────────────────┐               │  │
│  │  │ VIP - Urgente        │     │ María González       │               │  │
│  │  └──────────────────────┘     └──────────────────────┘               │  │
│  │                                                                        │  │
│  │  Notas                                                                 │  │
│  │  ┌────────────────────────────────────────────────────────────────┐  │  │
│  │  │ Cliente requiere entrega urgente...                            │  │  │
│  │  └────────────────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌─ PASO 2: ÍTEMS ───────────────────────────────────────────────────────┐ │
│  │                                                          [+ Agregar Ítem]│ │
│  │  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │  │ # │ Descripción    │ Cant │ Unidad │ P.Unit    │ Desc% │ Total │  │ │
│  │  ├───┼────────────────┼──────┼────────┼───────────┼───────┼───────┤  │ │
│  │  │ 1 │ Grúa Torre XYZ │  3   │ mes    │ 3,000,000 │  10%  │8.1M   │  │ │
│  │  │   │ [Equipo: GT-01]│      │        │           │       │ ✏️ 🗑️ │  │ │
│  │  ├───┼────────────────┼──────┼────────┼───────────┼───────┼───────┤  │ │
│  │  │ 2 │ Operador       │  90  │ día    │   50,000  │   0%  │4.5M   │  │ │
│  │  │   │ [Servicio]     │      │        │           │       │ ✏️ 🗑️ │  │ │
│  │  └───┴────────────────┴──────┴────────┴───────────┴───────┴───────┘  │ │
│  │                                                                        │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                                           Subtotal: $12,600,000  │ │ │
│  │  │                                           IVA (19%): $2,394,000  │ │ │
│  │  │                                           ━━━━━━━━━━━━━━━━━━━━━ │ │ │
│  │  │                                           TOTAL:    $14,994,000  │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌─ PASO 3: TÉRMINOS Y CONDICIONES ──────────────────────────────────────┐ │
│  │                                                                        │ │
│  │  Validez (días)    Forma de Pago              Plazo de Entrega       │ │
│  │  ┌──────────┐     ┌──────────────────────┐   ┌──────────────────┐   │ │
│  │  │ 30       │     │ 50% anticipo, 50%... │   │ 5 días hábiles   │   │ │
│  │  └──────────┘     └──────────────────────┘   └──────────────────┘   │ │
│  │                                                                        │ │
│  │  Garantía                                                              │ │
│  │  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │  │ 12 meses                                                       │  │ │
│  │  └────────────────────────────────────────────────────────────────┘  │ │
│  │                                                                        │ │
│  │  Condiciones Adicionales                                               │ │
│  │  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │  │ • Los precios incluyen IVA                                     │  │ │
│  │  │ • Equipo sujeto a disponibilidad                               │  │ │
│  │  └────────────────────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌─ PASO 4: ARCHIVOS ADJUNTOS ───────────────────────────────────────────┐ │
│  │                                                                        │ │
│  │  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │  │  📎 Arrastra archivos aquí o haz clic para seleccionar         │  │ │
│  │  │     (PDF, Word, Imágenes - Máx 50MB)                           │  │ │
│  │  └────────────────────────────────────────────────────────────────┘  │ │
│  │                                                                        │ │
│  │  Archivos Adjuntos:                                                    │ │
│  │  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │  │ 📄 Plano_Obra.pdf (2.3 MB)                              [X]    │  │ │
│  │  │ 📄 Especificaciones_Tecnicas.docx (1.1 MB)              [X]    │  │ │
│  │  └────────────────────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │                    [Guardar Borrador]  [Enviar a Aprobación]       │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### **Componente de Ítem (Modal)**

```
┌─────────────────────────────────────────────────────────────┐
│  AGREGAR ÍTEM                                          [X]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Tipo de Ítem:                                              │
│  ○ Equipo  ● Servicio  ○ Producto  ○ Mano de Obra  ○ Otro  │
│                                                              │
│  ┌─ EQUIPO ──────────────────────────────────────────────┐ │
│  │                                                        │ │
│  │  Seleccionar Equipo *                                 │ │
│  │  ┌──────────────────────────────────────────────┐    │ │
│  │  │ 🔍 Buscar equipo...                       ▼  │    │ │
│  │  └──────────────────────────────────────────────┘    │ │
│  │                                                        │ │
│  │  Tipo de Tarifa *                                     │ │
│  │  ○ Venta  ● Renta Día  ○ Renta Semana  ○ Renta Mes   │ │
│  │                                                        │ │
│  │  ┌─────────────────────────────────────────────────┐ │ │
│  │  │ Grúa Torre GT-01                                │ │ │
│  │  │ Altura: 40m | Capacidad: 8 ton                  │ │ │
│  │  │                                                  │ │ │
│  │  │ Precio Base:     $150,000/día                   │ │ │
│  │  │ Lista Cliente:   $127,500/día (-15%)            │ │ │
│  │  │ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │ │
│  │  │ Precio Sugerido: $127,500/día                   │ │ │
│  │  │ Rango: $120,000 - $225,000                      │ │ │
│  │  └─────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────┘ │
│                                                              │
│  Cantidad *            Unidad                                │
│  ┌──────────────┐     ┌──────────────┐                      │
│  │ 30           │     │ día          │                      │
│  └──────────────┘     └──────────────┘                      │
│                                                              │
│  Precio Unitario *     Descuento (%)                         │
│  ┌──────────────┐     ┌──────────────┐                      │
│  │ 127,500      │     │ 0            │                      │
│  └──────────────┘     └──────────────┘                      │
│                                                              │
│  ⚠️ Margen: 18.5% (por debajo del mínimo 20%)               │
│                                                              │
│  Motivo de Ajuste (si modificaste el precio):               │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Cliente frecuente con contrato anual               │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Especificaciones:                                           │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Incluye operador certificado                       │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │                         Subtotal: $3,825,000       │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  [Cancelar]                              [Agregar Ítem]     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 3️⃣ Vista de Detalle y Aprobación

### **Wireframe**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ← Volver                COTIZACIÓN #COT-2025-0001                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─ INFORMACIÓN GENERAL ──────────────────────────────────────────────────┐ │
│  │                                                                         │ │
│  │  Estado: [Pendiente ⏳]              Creado: 12/12/2025 10:30          │ │
│  │  Válida hasta: 12/01/2026            Por: María González               │ │
│  │                                                                         │ │
│  │  Cliente: Constructora ABC S.A.      Total: $15,351,000                │ │
│  │  RUT: 12.345.678-9                   IVA: $2,451,000                   │ │
│  │  Contacto: Juan Pérez                Subtotal: $12,900,000             │ │
│  │  Email: juan@constructora.cl                                           │ │
│  │  Teléfono: +56 9 1234 5678                                             │ │
│  │                                                                         │ │
│  │  [📄 Generar PDF] [📊 Exportar Excel] [🔗 Compartir] [✏️ Editar]      │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌─ TIMELINE DE ESTADOS ──────────────────────────────────────────────────┐ │
│  │                                                                         │ │
│  │  ●━━━━━━━━━●━━━━━━━━━●━━━━━━━━━○━━━━━━━━━○                           │ │
│  │  Borrador  Pendiente  Revisión  Aprobada  Convertida                   │ │
│  │  12/12     12/12                                                        │ │
│  │  10:30     14:00                                                        │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌─ TABS ─────────────────────────────────────────────────────────────────┐ │
│  │ [Ítems] [Historial] [Comentarios] [Documentos] [Versiones]             │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌─ ÍTEMS ────────────────────────────────────────────────────────────────┐ │
│  │                                                                         │ │
│  │  # │ Descripción              │ Cant │ Unidad │ P.Unit    │ Subtotal   │ │
│  │  ──┼──────────────────────────┼──────┼────────┼───────────┼────────────│ │
│  │  1 │ Grúa Torre XYZ           │  3   │ mes    │ 3,000,000 │ 8,100,000  │ │
│  │    │ Altura: 40m, Cap: 8 ton  │      │        │ (-10%)    │            │ │
│  │  ──┼──────────────────────────┼──────┼────────┼───────────┼────────────│ │
│  │  2 │ Operador Especializado   │  90  │ día    │   50,000  │ 4,500,000  │ │
│  │  ──┼──────────────────────────┼──────┼────────┼───────────┼────────────│ │
│  │  3 │ Transporte de Equipo     │  2   │ viaje  │  150,000  │   300,000  │ │
│  │                                                                         │ │
│  │                                           Subtotal:    $12,900,000      │ │
│  │                                           IVA (19%):   $ 2,451,000      │ │
│  │                                           ━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│  │                                           TOTAL:       $15,351,000      │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌─ HISTORIAL ────────────────────────────────────────────────────────────┐ │
│  │                                                                         │ │
│  │  ● 12/12/2025 14:00 - María González                                   │ │
│  │    Envió a aprobación                                                   │ │
│  │    Estado: borrador → pendiente                                         │ │
│  │                                                                         │ │
│  │  ● 12/12/2025 10:30 - María González                                   │ │
│  │    Creó la cotización                                                   │ │
│  │    Estado: → borrador                                                   │ │
│  │                                                                         │ │
│  │  ● 12/12/2025 10:35 - María González                                   │ │
│  │    Agregó ítem: Grúa Torre XYZ                                          │ │
│  │                                                                         │ │
│  │  ● 12/12/2025 10:40 - María González                                   │ │
│  │    Modificó precio de ítem #1                                           │ │
│  │    Precio: $3,000,000 → $2,700,000                                      │ │
│  │    Motivo: Cliente frecuente                                            │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌─ COMENTARIOS ──────────────────────────────────────────────────────────┐ │
│  │                                                                         │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐  │ │
│  │  │ 💬 Agregar comentario...                                        │  │ │
│  │  │                                                                  │  │ │
│  │  │ [Tipo: ▼ General] [☐ Importante] [☐ Interno]        [Enviar]   │  │ │
│  │  └─────────────────────────────────────────────────────────────────┘  │ │
│  │                                                                         │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐  │ │
│  │  │ 👤 Pedro Soto (Oficina Técnica)        12/12/2025 15:30         │  │ │
│  │  │ ⚠️ IMPORTANTE                                                    │  │ │
│  │  │                                                                  │  │ │
│  │  │ Equipo disponible solo desde el 15/12. Favor confirmar con      │  │ │
│  │  │ cliente si acepta la fecha.                                     │  │ │
│  │  │                                                                  │  │ │
│  │  │ [Responder]                                                      │  │ │
│  │  └─────────────────────────────────────────────────────────────────┘  │ │
│  │                                                                         │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐  │ │
│  │  │ 👤 María González (Comercial)          12/12/2025 14:00         │  │ │
│  │  │                                                                  │  │ │
│  │  │ Cotización lista para revisión. Cliente solicita descuento      │  │ │
│  │  │ adicional por volumen.                                          │  │ │
│  │  └─────────────────────────────────────────────────────────────────┘  │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌─ ACCIONES DE APROBACIÓN ───────────────────────────────────────────────┐ │
│  │                                                                         │ │
│  │  [✅ Aprobar]  [❌ Rechazar]  [🔄 Devolver para Revisión]              │ │
│  │                                                                         │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### **Modal de Aprobación**

```
┌─────────────────────────────────────────────────────────────┐
│  APROBAR COTIZACIÓN                                    [X]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ¿Estás seguro de aprobar esta cotización?                  │
│                                                              │
│  Cotización: COT-2025-0001                                  │
│  Cliente: Constructora ABC S.A.                              │
│  Total: $15,351,000                                          │
│                                                              │
│  Al aprobar:                                                 │
│  ✓ Los precios se bloquearán (no se podrán modificar)       │
│  ✓ Se generará un snapshot de la cotización                 │
│  ✓ El vendedor recibirá una notificación                    │
│  ✓ La cotización estará lista para convertir a factura      │
│                                                              │
│  Comentario (opcional):                                      │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Aprobado. Precios competitivos y margen aceptable. │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  [Cancelar]                                   [✅ Aprobar]  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### **Modal de Rechazo**

```
┌─────────────────────────────────────────────────────────────┐
│  RECHAZAR COTIZACIÓN                                   [X]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Cotización: COT-2025-0001                                  │
│  Cliente: Constructora ABC S.A.                              │
│                                                              │
│  Motivo del rechazo: *                                       │
│  ┌────────────────────────────────────────────────────┐    │
│  │ ▼ Seleccionar motivo...                            │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Opciones:                                                   │
│  • Margen insuficiente                                       │
│  • Precio fuera de política                                  │
│  • Cliente no cumple requisitos                              │
│  • Equipo no disponible                                      │
│  • Otro (especificar)                                        │
│                                                              │
│  Comentario detallado: *                                     │
│  ┌────────────────────────────────────────────────────┐    │
│  │ El margen de 15% está por debajo del mínimo        │    │
│  │ requerido (20%). Favor revisar precios.            │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ⚠️ El vendedor recibirá una notificación con este motivo   │
│                                                              │
│  [Cancelar]                                 [❌ Rechazar]   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 4️⃣ Vista de Compartir/Enlace Público

### **Wireframe**

```
┌─────────────────────────────────────────────────────────────┐
│  COMPARTIR COTIZACIÓN                                  [X]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Cotización: COT-2025-0001                                  │
│  Cliente: Constructora ABC S.A.                              │
│                                                              │
│  ┌─ ENLACE PÚBLICO ────────────────────────────────────┐   │
│  │                                                      │   │
│  │  https://erp-gruas.com/cotizaciones/publico/abc123  │   │
│  │                                          [📋 Copiar] │   │
│  │                                                      │   │
│  │  ✓ Enlace válido hasta: 12/01/2026                  │   │
│  │  ✓ No requiere autenticación                        │   │
│  │  ✓ El cliente puede ver y descargar                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─ ENVIAR POR EMAIL ──────────────────────────────────┐   │
│  │                                                      │   │
│  │  Para: *                                             │   │
│  │  ┌────────────────────────────────────────────┐    │   │
│  │  │ juan@constructora.cl                       │    │   │
│  │  └────────────────────────────────────────────┘    │   │
│  │                                                      │   │
│  │  Asunto:                                             │   │
│  │  ┌────────────────────────────────────────────┐    │   │
│  │  │ Cotización #COT-2025-0001                  │    │   │
│  │  └────────────────────────────────────────────┘    │   │
│  │                                                      │   │
│  │  Mensaje:                                            │   │
│  │  ┌────────────────────────────────────────────┐    │   │
│  │  │ Estimado Juan,                             │    │   │
│  │  │                                             │    │   │
│  │  │ Adjunto cotización solicitada.             │    │   │
│  │  │ Puedes ver y descargar en el siguiente     │    │   │
│  │  │ enlace: [ENLACE]                           │    │   │
│  │  │                                             │    │   │
│  │  │ Saludos,                                    │    │   │
│  │  │ María González                              │    │   │
│  │  └────────────────────────────────────────────┘    │   │
│  │                                                      │   │
│  │  ☑ Adjuntar PDF                                     │   │
│  │  ☐ Adjuntar Excel                                   │   │
│  │                                                      │   │
│  │  [Enviar Email]                                     │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─ ESTADÍSTICAS ──────────────────────────────────────┐   │
│  │                                                      │   │
│  │  👁️ Visto: 0 veces                                  │   │
│  │  📥 Descargado: 0 veces                              │   │
│  │  📅 Último acceso: -                                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  [Cerrar]                                                    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Estilos CSS Sugeridos

```css
/* ===== COLORES CORPORATIVOS ===== */
:root {
  --primary-color: #1976d2;
  --secondary-color: #424242;
  --success-color: #4caf50;
  --warning-color: #ff9800;
  --danger-color: #f44336;
  --info-color: #2196f3;
  
  /* Estados */
  --estado-borrador: #9e9e9e;
  --estado-pendiente: #ff9800;
  --estado-revision: #ff5722;
  --estado-aprobada: #4caf50;
  --estado-rechazada: #f44336;
  --estado-convertida: #2196f3;
  --estado-vencida: #757575;
}

/* ===== LISTA DE COTIZACIONES ===== */
.cotizaciones-table {
  width: 100%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.codigo-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.codigo-cell strong {
  font-size: 14px;
  color: var(--primary-color);
}

.codigo-cell small {
  font-size: 12px;
  color: #666;
}

.cliente-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cliente-cell strong {
  font-size: 14px;
}

.cliente-cell small {
  font-size: 11px;
  color: #888;
}

/* ===== CHIPS DE ESTADO ===== */
mat-chip.estado-borrador {
  background-color: var(--estado-borrador) !important;
  color: white;
}

mat-chip.estado-pendiente {
  background-color: var(--estado-pendiente) !important;
  color: white;
}

mat-chip.estado-revision {
  background-color: var(--estado-revision) !important;
  color: white;
}

mat-chip.estado-aprobada {
  background-color: var(--estado-aprobada) !important;
  color: white;
}

mat-chip.estado-rechazada {
  background-color: var(--estado-rechazada) !important;
  color: white;
}

mat-chip.estado-convertida {
  background-color: var(--estado-convertida) !important;
  color: white;
}

mat-chip.estado-vencida {
  background-color: var(--estado-vencida) !important;
  color: white;
}

/* ===== FORMULARIO ===== */
.form-section {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 16px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.form-section h3 {
  margin-top: 0;
  color: var(--secondary-color);
  border-bottom: 2px solid var(--primary-color);
  padding-bottom: 8px;
}

/* ===== TABLA DE ÍTEMS ===== */
.items-table {
  width: 100%;
  border-collapse: collapse;
}

.items-table th {
  background-color: #f5f5f5;
  padding: 12px;
  text-align: left;
  font-weight: 600;
  border-bottom: 2px solid #ddd;
}

.items-table td {
  padding: 12px;
  border-bottom: 1px solid #eee;
}

.items-table tr:hover {
  background-color: #f9f9f9;
}

/* ===== TOTALES ===== */
.totales-box {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
}

.totales-box .row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.totales-box .total-row {
  border-top: 2px solid #333;
  margin-top: 8px;
  padding-top: 12px;
  font-size: 18px;
  font-weight: 700;
}

/* ===== TIMELINE ===== */
.timeline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  background: white;
  border-radius: 8px;
  margin-bottom: 16px;
}

.timeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}

.timeline-step.completed .timeline-icon {
  background-color: var(--success-color);
}

.timeline-step.active .timeline-icon {
  background-color: var(--primary-color);
}

.timeline-step.pending .timeline-icon {
  background-color: #ddd;
}

.timeline-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  z-index: 2;
}

.timeline-line {
  position: absolute;
  top: 20px;
  left: 50%;
  right: -50%;
  height: 2px;
  background-color: #ddd;
  z-index: 1;
}

.timeline-step.completed .timeline-line {
  background-color: var(--success-color);
}

/* ===== COMENTARIOS ===== */
.comentario-card {
  background: white;
  border-left: 4px solid var(--primary-color);
  padding: 16px;
  margin-bottom: 12px;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.comentario-card.importante {
  border-left-color: var(--warning-color);
  background-color: #fff3e0;
}

.comentario-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.comentario-autor {
  font-weight: 600;
  color: var(--secondary-color);
}

.comentario-fecha {
  font-size: 12px;
  color: #888;
}

/* ===== BOTONES DE ACCIÓN ===== */
.btn-aprobar {
  background-color: var(--success-color);
  color: white;
}

.btn-rechazar {
  background-color: var(--danger-color);
  color: white;
}

.btn-devolver {
  background-color: var(--warning-color);
  color: white;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .filtros-container {
    flex-direction: column;
  }
  
  .filtros-container mat-form-field {
    width: 100%;
  }
  
  .timeline {
    flex-direction: column;
  }
  
  .timeline-line {
    display: none;
  }
}
```

---

## ✅ Checklist de Implementación

### **Componentes Angular**
- [ ] `CotizacionesListComponent`
- [ ] `CotizacionFormComponent`
- [ ] `CotizacionDetalleComponent`
- [ ] `ItemFormDialogComponent`
- [ ] `AprobarDialogComponent`
- [ ] `RechazarDialogComponent`
- [ ] `CompartirDialogComponent`

### **Servicios**
- [ ] `CotizacionesService`
- [ ] `ItemsService`
- [ ] `DocumentosService`
- [ ] `PermisosService`

### **Directivas**
- [ ] `TienePermisoDirective`
- [ ] `EstadoColorDirective`

### **Pipes**
- [ ] `EstadoLabelPipe`
- [ ] `EstadoIconPipe`

---

**Última actualización**: 12/12/2025  
**Versión**: 1.0  
**Autor**: Sistema ERP Grúas
