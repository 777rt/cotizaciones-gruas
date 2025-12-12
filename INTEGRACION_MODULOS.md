# 🔗 Integración de Módulos - Cotizaciones, Clientes y Obras

## 🎯 Arquitectura de Integración

```
┌─────────────────────────────────────────────────────────────┐
│                    MÓDULOS INTEGRADOS                        │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
    ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
    │   CLIENTES   │ │     OBRAS    │ │ COTIZACIONES │
    │  (Obligatorio│ │  (Opcional)  │ │   (Principal)│
    └──────────────┘ └──────────────┘ └──────────────┘
            │               │               │
            └───────────────┼───────────────┘
                            ▼
                    ┌──────────────┐
                    │  Relaciones  │
                    │  y Triggers  │
                    └──────────────┘
```

---

## 🗄️ Estructura de Base de Datos

### **Tabla: proyectos (obras)**

```sql
CREATE TABLE proyectos (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    
    -- Relación con cliente
    cliente_id INT(10) UNSIGNED NOT NULL,
    
    -- Información del proyecto
    codigo VARCHAR(50) UNIQUE NOT NULL, -- OBRA-2025-0001
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT NULL,
    
    -- Ubicación
    direccion TEXT NULL,
    comuna VARCHAR(100) NULL,
    ciudad VARCHAR(100) NULL,
    region VARCHAR(100) NULL,
    coordenadas_gps VARCHAR(100) NULL,
    
    -- Fechas
    fecha_inicio DATE NULL,
    fecha_fin_estimada DATE NULL,
    fecha_fin_real DATE NULL,
    
    -- Estado del proyecto
    estado ENUM(
        'cotizado',      -- Tiene cotización pero no aprobada
        'abierta',       -- Cotización aprobada, proyecto activo
        'en_ejecucion',  -- Equipos desplegados
        'suspendida',    -- Temporalmente detenida
        'finalizada',    -- Completada
        'cancelada'      -- Cancelada
    ) NOT NULL DEFAULT 'cotizado',
    
    -- Información financiera
    presupuesto_estimado DECIMAL(12,2) NULL,
    presupuesto_aprobado DECIMAL(12,2) NULL,
    
    -- Responsables
    responsable_cliente VARCHAR(200) NULL,
    responsable_interno INT(11) NULL,
    
    -- Metadata
    notas TEXT NULL,
    prioridad ENUM('baja', 'media', 'alta', 'urgente') DEFAULT 'media',
    
    -- Auditoría
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    creado_por INT(11) NOT NULL,
    
    -- Constraints
    CONSTRAINT fk_proyecto_cliente FOREIGN KEY (cliente_id) 
        REFERENCES clientes(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_responsable FOREIGN KEY (responsable_interno) 
        REFERENCES usuarios(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_creador FOREIGN KEY (creado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_proyecto_cliente (cliente_id),
    INDEX idx_proyecto_estado (estado),
    INDEX idx_proyecto_codigo (codigo),
    INDEX idx_proyecto_fechas (fecha_inicio, fecha_fin_estimada)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **Actualización: cotizaciones**

```sql
-- Ya existe en cotizaciones_mariadb_INT.sql
-- Solo verificar que obra_id esté definido como:

ALTER TABLE cotizaciones
MODIFY COLUMN obra_id INT(11) NULL COMMENT 'Proyecto/Obra asociada (opcional)';

-- Agregar foreign key si no existe
ALTER TABLE cotizaciones
ADD CONSTRAINT fk_cotizacion_obra FOREIGN KEY (obra_id) 
    REFERENCES proyectos(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- Índice
CREATE INDEX idx_cotizaciones_obra ON cotizaciones(obra_id);
```

### **Tabla: proyecto_historial**

```sql
CREATE TABLE proyecto_historial (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    proyecto_id INT(11) NOT NULL,
    
    -- Tipo de evento
    evento ENUM(
        'creacion',
        'cambio_estado',
        'cotizacion_asociada',
        'cotizacion_aprobada',
        'modificacion',
        'comentario'
    ) NOT NULL,
    
    -- Detalles del evento
    estado_anterior VARCHAR(50) NULL,
    estado_nuevo VARCHAR(50) NULL,
    descripcion TEXT NULL,
    
    -- Relación con cotización (si aplica)
    cotizacion_id INT(11) NULL,
    
    -- Usuario que realizó la acción
    realizado_por INT(11) NOT NULL,
    
    -- Auditoría
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT fk_proyecto_hist_proyecto FOREIGN KEY (proyecto_id) 
        REFERENCES proyectos(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_hist_cotizacion FOREIGN KEY (cotizacion_id) 
        REFERENCES cotizaciones(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_proyecto_hist_usuario FOREIGN KEY (realizado_por) 
        REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Índices
    INDEX idx_proyecto_hist_proyecto (proyecto_id),
    INDEX idx_proyecto_hist_fecha (fecha DESC),
    INDEX idx_proyecto_hist_evento (evento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 🔄 Flujos de Integración

### **Flujo 1: Crear Cotización con Cliente y Obra**

```
1. Usuario selecciona CLIENTE (obligatorio)
   ↓
2. Sistema carga obras del cliente
   ↓
3. Usuario selecciona OBRA (opcional)
   - Si no existe, puede crear nueva
   - Si existe, se asocia automáticamente
   ↓
4. Se crea cotización vinculada a:
   - cliente_id (obligatorio)
   - obra_id (opcional)
   ↓
5. Si obra_id existe:
   - Se registra en proyecto_historial
   - Estado de obra: 'cotizado'
```

### **Flujo 2: Aprobar Cotización → Cambio de Estado de Obra**

```
1. Cotización en estado 'pendiente'
   ↓
2. Usuario con permisos aprueba
   ↓
3. Sistema ejecuta:
   a) Cambia estado cotización → 'aprobada'
   b) Bloquea precios
   c) SI tiene obra_id asociada:
      - Cambia estado obra: 'cotizado' → 'abierta'
      - Actualiza presupuesto_aprobado
      - Registra en proyecto_historial
   ↓
4. Notificaciones:
   - Vendedor: "Cotización aprobada"
   - Responsable obra: "Proyecto abierto"
   - Logística: "Preparar equipos"
```

### **Flujo 3: Historial de Cotizaciones por Obra**

```
1. Usuario abre detalle de OBRA
   ↓
2. Sistema muestra:
   - Información general de la obra
   - Lista de cotizaciones asociadas
   - Estado de cada cotización
   - Total cotizado vs aprobado
   ↓
3. Usuario puede:
   - Ver detalle de cada cotización
   - Crear nueva cotización para la obra
   - Comparar versiones
```

---

## 💻 Implementación Backend (NestJS)

### **Servicio de Integración**

```typescript
// integracion.service.ts

@Injectable()
export class IntegracionService {
  constructor(
    private readonly cotizacionesService: CotizacionesService,
    private readonly proyectosService: ProyectosService,
    private readonly clientesService: ClientesService,
    private readonly prisma: PrismaService
  ) {}
  
  /**
   * Crear cotización con validación de cliente y obra
   */
  async crearCotizacionConIntegracion(
    dto: CreateCotizacionDto,
    usuarioId: number
  ): Promise<Cotizacion> {
    
    // 1. Validar que el cliente existe
    const cliente = await this.clientesService.findOne(dto.cliente_id);
    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }
    
    // 2. Si se especifica obra, validar que pertenece al cliente
    if (dto.obra_id) {
      const obra = await this.proyectosService.findOne(dto.obra_id);
      
      if (!obra) {
        throw new NotFoundException('Obra no encontrada');
      }
      
      if (obra.cliente_id !== dto.cliente_id) {
        throw new BadRequestException(
          'La obra no pertenece al cliente seleccionado'
        );
      }
    }
    
    // 3. Crear cotización
    const cotizacion = await this.cotizacionesService.create(dto, usuarioId);
    
    // 4. Si tiene obra, registrar en historial del proyecto
    if (dto.obra_id) {
      await this.registrarCotizacionEnProyecto(dto.obra_id, cotizacion.id, usuarioId);
    }
    
    return cotizacion;
  }
  
  /**
   * Aprobar cotización y actualizar estado de obra
   */
  async aprobarCotizacionConIntegracion(
    cotizacionId: number,
    usuarioId: number,
    comentario?: string
  ): Promise<Cotizacion> {
    
    // 1. Obtener cotización
    const cotizacion = await this.cotizacionesService.findOne(cotizacionId);
    
    if (!cotizacion) {
      throw new NotFoundException('Cotización no encontrada');
    }
    
    // 2. Validar que puede ser aprobada
    if (cotizacion.estado !== 'pendiente') {
      throw new BadRequestException(
        `No se puede aprobar una cotización en estado ${cotizacion.estado}`
      );
    }
    
    // 3. Iniciar transacción
    return await this.prisma.$transaction(async (tx) => {
      
      // 3a. Aprobar cotización
      const cotizacionAprobada = await this.cotizacionesService.aprobar(
        cotizacionId,
        usuarioId,
        comentario
      );
      
      // 3b. Si tiene obra asociada, actualizar estado
      if (cotizacion.obra_id) {
        await this.actualizarEstadoObraAlAprobar(
          cotizacion.obra_id,
          cotizacion,
          usuarioId,
          tx
        );
      }
      
      return cotizacionAprobada;
    });
  }
  
  /**
   * Actualizar estado de obra al aprobar cotización
   */
  private async actualizarEstadoObraAlAprobar(
    obraId: number,
    cotizacion: Cotizacion,
    usuarioId: number,
    tx: any
  ): Promise<void> {
    
    const obra = await tx.proyectos.findUnique({
      where: { id: obraId }
    });
    
    if (!obra) {
      throw new NotFoundException('Obra no encontrada');
    }
    
    // Solo cambiar estado si está en 'cotizado'
    if (obra.estado === 'cotizado') {
      
      // Actualizar obra
      await tx.proyectos.update({
        where: { id: obraId },
        data: {
          estado: 'abierta',
          presupuesto_aprobado: cotizacion.total,
          fecha_inicio: new Date() // O la fecha especificada
        }
      });
      
      // Registrar en historial
      await tx.proyectoHistorial.create({
        data: {
          proyecto_id: obraId,
          evento: 'cotizacion_aprobada',
          estado_anterior: 'cotizado',
          estado_nuevo: 'abierta',
          descripcion: `Cotización ${cotizacion.codigo} aprobada. Proyecto abierto.`,
          cotizacion_id: cotizacion.id,
          realizado_por: usuarioId
        }
      });
      
      // Notificar a responsables
      await this.notificarCambioEstadoObra(obra, 'abierta', cotizacion);
    }
  }
  
  /**
   * Registrar cotización en historial del proyecto
   */
  private async registrarCotizacionEnProyecto(
    proyectoId: number,
    cotizacionId: number,
    usuarioId: number
  ): Promise<void> {
    
    await this.prisma.proyectoHistorial.create({
      data: {
        proyecto_id: proyectoId,
        evento: 'cotizacion_asociada',
        descripcion: 'Nueva cotización asociada al proyecto',
        cotizacion_id: cotizacionId,
        realizado_por: usuarioId
      }
    });
  }
  
  /**
   * Obtener cotizaciones de una obra
   */
  async obtenerCotizacionesPorObra(obraId: number): Promise<CotizacionResumen[]> {
    
    const cotizaciones = await this.prisma.cotizaciones.findMany({
      where: {
        obra_id: obraId,
        deleted_at: null
      },
      include: {
        cliente: true,
        creador: true,
        items: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return cotizaciones.map(cot => ({
      id: cot.id,
      codigo: cot.codigo,
      fecha_emision: cot.fecha_emision,
      estado: cot.estado,
      total: cot.total,
      cliente: cot.cliente.nombre_fantasia,
      vendedor: cot.creador.nombre,
      items_count: cot.items.length
    }));
  }
  
  /**
   * Obtener obras de un cliente
   */
  async obtenerObrasDeCliente(clienteId: number): Promise<Proyecto[]> {
    
    return await this.prisma.proyectos.findMany({
      where: {
        cliente_id: clienteId,
        deleted_at: null
      },
      orderBy: {
        created_at: 'desc'
      }
    });
  }
  
  /**
   * Crear obra desde cotización
   */
  async crearObraDesdeFormulario(
    dto: CreateProyectoDto,
    usuarioId: number
  ): Promise<Proyecto> {
    
    // Generar código automático
    const codigo = await this.generarCodigoObra();
    
    const obra = await this.prisma.proyectos.create({
      data: {
        ...dto,
        codigo,
        estado: 'cotizado',
        creado_por: usuarioId
      }
    });
    
    // Registrar en historial
    await this.prisma.proyectoHistorial.create({
      data: {
        proyecto_id: obra.id,
        evento: 'creacion',
        descripcion: 'Proyecto creado',
        realizado_por: usuarioId
      }
    });
    
    return obra;
  }
  
  /**
   * Generar código de obra
   */
  private async generarCodigoObra(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.proyectos.count({
      where: {
        codigo: {
          startsWith: `OBRA-${year}-`
        }
      }
    });
    
    const numero = (count + 1).toString().padStart(4, '0');
    return `OBRA-${year}-${numero}`;
  }
  
  /**
   * Notificar cambio de estado de obra
   */
  private async notificarCambioEstadoObra(
    obra: Proyecto,
    nuevoEstado: string,
    cotizacion: Cotizacion
  ): Promise<void> {
    
    // Notificar a responsable interno
    if (obra.responsable_interno) {
      await this.notificacionesService.enviar({
        usuario_id: obra.responsable_interno,
        tipo: 'proyecto_abierto',
        titulo: `Proyecto ${obra.codigo} abierto`,
        mensaje: `La cotización ${cotizacion.codigo} fue aprobada. El proyecto está ahora activo.`,
        url: `/proyectos/${obra.id}`
      });
    }
    
    // Notificar a logística
    await this.notificacionesService.enviarARol({
      rol: 'logistica',
      tipo: 'proyecto_abierto',
      titulo: `Nuevo proyecto activo: ${obra.codigo}`,
      mensaje: `Preparar equipos para el proyecto ${obra.nombre}`,
      url: `/proyectos/${obra.id}`
    });
  }
}
```

### **Controlador**

```typescript
// cotizaciones.controller.ts

@Controller('cotizaciones')
export class CotizacionesController {
  
  constructor(
    private readonly integracionService: IntegracionService
  ) {}
  
  /**
   * Crear cotización con integración
   */
  @Post()
  async create(
    @Body() dto: CreateCotizacionDto,
    @Request() req
  ) {
    return this.integracionService.crearCotizacionConIntegracion(
      dto,
      req.user.id
    );
  }
  
  /**
   * Aprobar cotización (actualiza obra automáticamente)
   */
  @Post(':id/aprobar')
  async aprobar(
    @Param('id') id: string,
    @Body() dto: AprobarCotizacionDto,
    @Request() req
  ) {
    return this.integracionService.aprobarCotizacionConIntegracion(
      +id,
      req.user.id,
      dto.comentario
    );
  }
  
  /**
   * Obtener obras de un cliente
   */
  @Get('clientes/:clienteId/obras')
  async obtenerObrasCliente(@Param('clienteId') clienteId: string) {
    return this.integracionService.obtenerObrasDeCliente(+clienteId);
  }
  
  /**
   * Crear obra rápida desde formulario
   */
  @Post('obras/crear-rapida')
  async crearObraRapida(
    @Body() dto: CreateProyectoDto,
    @Request() req
  ) {
    return this.integracionService.crearObraDesdeFormulario(
      dto,
      req.user.id
    );
  }
}

// proyectos.controller.ts

@Controller('proyectos')
export class ProyectosController {
  
  constructor(
    private readonly integracionService: IntegracionService
  ) {}
  
  /**
   * Obtener cotizaciones de una obra
   */
  @Get(':id/cotizaciones')
  async obtenerCotizaciones(@Param('id') id: string) {
    return this.integracionService.obtenerCotizacionesPorObra(+id);
  }
  
  /**
   * Obtener historial del proyecto
   */
  @Get(':id/historial')
  async obtenerHistorial(@Param('id') id: string) {
    return this.proyectosService.obtenerHistorial(+id);
  }
}
```

---

## 🎨 Interfaz de Usuario

### **Selector de Cliente y Obra en Formulario**

```html
<!-- cotizacion-form.component.html -->

<form [formGroup]="cotizacionForm">
  
  <!-- CLIENTE (Obligatorio) -->
  <mat-form-field appearance="outline" class="full-width">
    <mat-label>Cliente *</mat-label>
    <mat-select formControlName="cliente_id" 
                (selectionChange)="onClienteChange($event)">
      <mat-option>
        <ngx-mat-select-search 
          placeholderLabel="Buscar cliente..."
          noEntriesFoundLabel="No se encontraron clientes"
          [formControl]="clienteFilterCtrl">
        </ngx-mat-select-search>
      </mat-option>
      <mat-option *ngFor="let cliente of clientesFiltrados$ | async" 
                  [value]="cliente.id">
        <div class="cliente-option">
          <strong>{{ cliente.nombre_fantasia }}</strong>
          <small>RUT: {{ cliente.rut }}</small>
        </div>
      </mat-option>
    </mat-select>
    <mat-error *ngIf="cotizacionForm.get('cliente_id').hasError('required')">
      El cliente es obligatorio
    </mat-error>
  </mat-form-field>
  
  <!-- OBRA (Opcional) -->
  <mat-form-field appearance="outline" class="full-width">
    <mat-label>Obra/Proyecto (Opcional)</mat-label>
    <mat-select formControlName="obra_id" 
                [disabled]="!cotizacionForm.get('cliente_id').value">
      <mat-option [value]="null">Sin obra asociada</mat-option>
      <mat-option *ngFor="let obra of obrasCliente" [value]="obra.id">
        <div class="obra-option">
          <strong>{{ obra.codigo }} - {{ obra.nombre }}</strong>
          <small>Estado: {{ obra.estado | estadoLabel }}</small>
          <small>{{ obra.direccion }}</small>
        </div>
      </mat-option>
    </mat-select>
    <mat-hint>
      <button mat-button type="button" 
              (click)="crearObraRapida()"
              [disabled]="!cotizacionForm.get('cliente_id').value">
        <mat-icon>add</mat-icon>
        Crear nueva obra
      </button>
    </mat-hint>
  </mat-form-field>
  
  <!-- Información de la obra seleccionada -->
  <mat-card *ngIf="obraSeleccionada" class="obra-info">
    <mat-card-header>
      <mat-card-title>
        <mat-icon>business</mat-icon>
        {{ obraSeleccionada.nombre }}
      </mat-card-title>
      <mat-card-subtitle>{{ obraSeleccionada.codigo }}</mat-card-subtitle>
    </mat-card-header>
    <mat-card-content>
      <div class="info-row">
        <span class="label">Estado:</span>
        <mat-chip [class]="'estado-' + obraSeleccionada.estado">
          {{ obraSeleccionada.estado | estadoLabel }}
        </mat-chip>
      </div>
      <div class="info-row">
        <span class="label">Dirección:</span>
        <span>{{ obraSeleccionada.direccion }}</span>
      </div>
      <div class="info-row">
        <span class="label">Responsable:</span>
        <span>{{ obraSeleccionada.responsable_cliente }}</span>
      </div>
      <div class="info-row" *ngIf="obraSeleccionada.presupuesto_estimado">
        <span class="label">Presupuesto:</span>
        <span>{{ obraSeleccionada.presupuesto_estimado | currency }}</span>
      </div>
    </mat-card-content>
  </mat-card>
  
</form>
```

### **Modal de Crear Obra Rápida**

```html
<!-- crear-obra-dialog.component.html -->

<h2 mat-dialog-title>Crear Nueva Obra</h2>

<mat-dialog-content>
  <form [formGroup]="obraForm">
    
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Nombre de la Obra *</mat-label>
      <input matInput formControlName="nombre" 
             placeholder="Ej: Construcción Edificio Central">
      <mat-error>El nombre es obligatorio</mat-error>
    </mat-form-field>
    
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Descripción</mat-label>
      <textarea matInput formControlName="descripcion" 
                rows="3"
                placeholder="Descripción del proyecto..."></textarea>
    </mat-form-field>
    
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Dirección</mat-label>
      <input matInput formControlName="direccion">
    </mat-form-field>
    
    <div class="row">
      <mat-form-field appearance="outline">
        <mat-label>Comuna</mat-label>
        <input matInput formControlName="comuna">
      </mat-form-field>
      
      <mat-form-field appearance="outline">
        <mat-label>Ciudad</mat-label>
        <input matInput formControlName="ciudad">
      </mat-form-field>
      
      <mat-form-field appearance="outline">
        <mat-label>Región</mat-label>
        <mat-select formControlName="region">
          <mat-option *ngFor="let region of regiones" [value]="region">
            {{ region }}
          </mat-option>
        </mat-select>
      </mat-form-field>
    </div>
    
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Responsable del Cliente</mat-label>
      <input matInput formControlName="responsable_cliente">
    </mat-form-field>
    
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Presupuesto Estimado</mat-label>
      <input matInput type="number" formControlName="presupuesto_estimado">
      <span matPrefix>$&nbsp;</span>
    </mat-form-field>
    
  </form>
</mat-dialog-content>

<mat-dialog-actions align="end">
  <button mat-button mat-dialog-close>Cancelar</button>
  <button mat-raised-button color="primary" 
          (click)="guardar()"
          [disabled]="obraForm.invalid">
    Crear Obra
  </button>
</mat-dialog-actions>
```

### **Vista de Historial de Cotizaciones en Obra**

```html
<!-- proyecto-detalle.component.html -->

<mat-tab-group>
  
  <!-- Tab de Información General -->
  <mat-tab label="Información">
    <!-- ... -->
  </mat-tab>
  
  <!-- Tab de Cotizaciones -->
  <mat-tab label="Cotizaciones">
    <div class="cotizaciones-obra">
      
      <div class="header">
        <h3>Cotizaciones Asociadas</h3>
        <button mat-raised-button color="primary" 
                (click)="crearCotizacion()">
          <mat-icon>add</mat-icon>
          Nueva Cotización
        </button>
      </div>
      
      <!-- Resumen -->
      <div class="resumen-cotizaciones">
        <mat-card>
          <mat-card-content>
            <div class="stat">
              <span class="label">Total Cotizado:</span>
              <span class="value">{{ totalCotizado | currency }}</span>
            </div>
            <div class="stat">
              <span class="label">Total Aprobado:</span>
              <span class="value success">{{ totalAprobado | currency }}</span>
            </div>
            <div class="stat">
              <span class="label">Cotizaciones:</span>
              <span class="value">{{ cotizaciones.length }}</span>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
      
      <!-- Lista de Cotizaciones -->
      <table mat-table [dataSource]="cotizaciones" class="cotizaciones-table">
        
        <ng-container matColumnDef="codigo">
          <th mat-header-cell *matHeaderCellDef>Código</th>
          <td mat-cell *matCellDef="let cot">
            <strong>{{ cot.codigo }}</strong>
            <br>
            <small>{{ cot.fecha_emision | date }}</small>
          </td>
        </ng-container>
        
        <ng-container matColumnDef="vendedor">
          <th mat-header-cell *matHeaderCellDef>Vendedor</th>
          <td mat-cell *matCellDef="let cot">{{ cot.vendedor }}</td>
        </ng-container>
        
        <ng-container matColumnDef="total">
          <th mat-header-cell *matHeaderCellDef>Total</th>
          <td mat-cell *matCellDef="let cot">
            {{ cot.total | currency }}
          </td>
        </ng-container>
        
        <ng-container matColumnDef="estado">
          <th mat-header-cell *matHeaderCellDef>Estado</th>
          <td mat-cell *matCellDef="let cot">
            <mat-chip [class]="'estado-' + cot.estado">
              {{ cot.estado | estadoLabel }}
            </mat-chip>
          </td>
        </ng-container>
        
        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef>Acciones</th>
          <td mat-cell *matCellDef="let cot">
            <button mat-icon-button (click)="verCotizacion(cot)">
              <mat-icon>visibility</mat-icon>
            </button>
            <button mat-icon-button (click)="generarPdf(cot)">
              <mat-icon>picture_as_pdf</mat-icon>
            </button>
          </td>
        </ng-container>
        
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
      
    </div>
  </mat-tab>
  
  <!-- Tab de Historial -->
  <mat-tab label="Historial">
    <div class="historial-proyecto">
      <mat-list>
        <mat-list-item *ngFor="let evento of historial">
          <mat-icon matListItemIcon [class]="'evento-' + evento.evento">
            {{ getEventoIcon(evento.evento) }}
          </mat-icon>
          <div matListItemTitle>{{ evento.descripcion }}</div>
          <div matListItemLine>
            {{ evento.fecha | date:'dd/MM/yyyy HH:mm' }} - 
            {{ evento.usuario.nombre }}
          </div>
        </mat-list-item>
      </mat-list>
    </div>
  </mat-tab>
  
</mat-tab-group>
```

---

## 🔔 Notificaciones Automáticas

### **Eventos que Generan Notificaciones**

| Evento | Destinatarios | Mensaje |
|--------|--------------|---------|
| Cotización asociada a obra | Responsable obra | "Nueva cotización asociada al proyecto {codigo}" |
| Cotización aprobada → Obra abierta | Responsable obra, Logística | "Proyecto {codigo} abierto. Preparar equipos." |
| Obra cambia a 'en_ejecucion' | Comercial, Finanzas | "Proyecto {codigo} en ejecución" |
| Obra finalizada | Todos los involucrados | "Proyecto {codigo} finalizado" |

---

## ✅ Checklist de Implementación

### **Backend**
- [ ] Tabla `proyectos` creada
- [ ] Tabla `proyecto_historial` creada
- [ ] Foreign key `cotizaciones.obra_id` configurada
- [ ] Servicio de integración implementado
- [ ] Triggers de cambio de estado
- [ ] Endpoints de consulta

### **Frontend**
- [ ] Selector de cliente (obligatorio)
- [ ] Selector de obra (opcional)
- [ ] Modal de crear obra rápida
- [ ] Vista de cotizaciones por obra
- [ ] Historial de proyecto
- [ ] Notificaciones de cambio de estado

### **Validaciones**
- [ ] Cliente obligatorio
- [ ] Obra debe pertenecer al cliente
- [ ] Estado de obra se actualiza al aprobar
- [ ] Historial se registra correctamente

---

**Última actualización**: 12/12/2025  
**Versión**: 1.0  
**Autor**: Sistema ERP Grúas
