# Módulo de Cotizaciones - Sistema ERP Grúas

## 1. Visión General

El módulo de cotizaciones gestiona el ciclo completo desde la solicitud inicial hasta la conversión en pedido/factura, integrándose con clientes, proyectos y equipos.

## 2. Modelo de Datos

### 2.1 Entidad Principal: Cotización

```typescript
// backend/src/modules/cotizaciones/entities/cotizacion.entity.ts
@Entity('cotizaciones')
export class Cotizacion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  codigo: string; // COT-2025-0001

  @Column({ type: 'enum', enum: EstadoCotizacion, default: EstadoCotizacion.BORRADOR })
  estado: EstadoCotizacion;

  @ManyToOne(() => Cliente)
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;

  @ManyToOne(() => Proyecto, { nullable: true })
  @JoinColumn({ name: 'proyecto_id' })
  proyecto?: Proyecto;

  @Column({ type: 'date' })
  fechaEmision: Date;

  @Column({ type: 'date' })
  fechaVencimiento: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 19 })
  iva: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total: number;

  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @Column({ type: 'text', nullable: true })
  terminosCondiciones: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'creado_por_id' })
  creadoPor: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'aprobado_por_id' })
  aprobadoPor?: User;

  @Column({ type: 'timestamp', nullable: true })
  fechaAprobacion?: Date;

  @OneToMany(() => CotizacionItem, item => item.cotizacion, { cascade: true })
  items: CotizacionItem[];

  @OneToMany(() => CotizacionDocumento, doc => doc.cotizacion, { cascade: true })
  documentos: CotizacionDocumento[];

  @OneToMany(() => CotizacionHistorial, hist => hist.cotizacion, { cascade: true })
  historial: CotizacionHistorial[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

enum EstadoCotizacion {
  BORRADOR = 'borrador',
  PENDIENTE = 'pendiente',
  REVISION = 'revision',
  APROBADA = 'aprobada',
  RECHAZADA = 'rechazada',
  VENCIDA = 'vencida',
  CONVERTIDA = 'convertida'
}
```

### 2.2 Ítems de Cotización

```typescript
@Entity('cotizacion_items')
export class CotizacionItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Cotizacion, cot => cot.items, { onDelete: 'CASCADE' })
  cotizacion: Cotizacion;

  @Column({ type: 'int' })
  orden: number;

  @Column({ type: 'enum', enum: TipoItem })
  tipo: TipoItem; // EQUIPO, SERVICIO, PRODUCTO

  @ManyToOne(() => Equipo, { nullable: true })
  equipo?: Equipo;

  @Column()
  descripcion: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  cantidad: number;

  @Column({ length: 20 })
  unidad: string; // día, hora, unidad

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  precioUnitario: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  descuento: number; // porcentaje

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  subtotal: number;
}

enum TipoItem {
  EQUIPO = 'equipo',
  SERVICIO = 'servicio',
  PRODUCTO = 'producto'
}
```

### 2.3 Documentos Adjuntos

```typescript
@Entity('cotizacion_documentos')
export class CotizacionDocumento {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Cotizacion, cot => cot.documentos, { onDelete: 'CASCADE' })
  cotizacion: Cotizacion;

  @Column()
  nombre: string;

  @Column()
  tipo: string; // pdf, docx, xlsx

  @Column()
  url: string;

  @Column({ type: 'int' })
  tamanio: number; // bytes

  @ManyToOne(() => User)
  subidoPor: User;

  @CreateDateColumn()
  fechaSubida: Date;
}
```

### 2.4 Historial de Cambios

```typescript
@Entity('cotizacion_historial')
export class CotizacionHistorial {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Cotizacion, cot => cot.historial, { onDelete: 'CASCADE' })
  cotizacion: Cotizacion;

  @Column({ type: 'enum', enum: AccionHistorial })
  accion: AccionHistorial;

  @Column({ type: 'enum', enum: EstadoCotizacion, nullable: true })
  estadoAnterior?: EstadoCotizacion;

  @Column({ type: 'enum', enum: EstadoCotizacion, nullable: true })
  estadoNuevo?: EstadoCotizacion;

  @Column({ type: 'text', nullable: true })
  comentario: string;

  @ManyToOne(() => User)
  realizadoPor: User;

  @CreateDateColumn()
  fecha: Date;
}

enum AccionHistorial {
  CREACION = 'creacion',
  MODIFICACION = 'modificacion',
  CAMBIO_ESTADO = 'cambio_estado',
  APROBACION = 'aprobacion',
  RECHAZO = 'rechazo',
  CONVERSION = 'conversion'
}
```

## 3. Flujo de Estados

```
BORRADOR → PENDIENTE → REVISION → APROBADA → CONVERTIDA
    ↓          ↓           ↓           ↓
RECHAZADA  RECHAZADA   RECHAZADA   VENCIDA
```

### Transiciones Permitidas:

- **BORRADOR → PENDIENTE**: Usuario envía cotización para revisión
- **PENDIENTE → REVISION**: Supervisor inicia revisión
- **REVISION → APROBADA**: Aprobador autoriza
- **REVISION → RECHAZADA**: Aprobador rechaza
- **APROBADA → CONVERTIDA**: Se genera pedido/factura
- **APROBADA → VENCIDA**: Fecha vencimiento superada
- **Cualquier estado → BORRADOR**: Solo admin puede revertir

## 4. Arquitectura Backend

### 4.1 Estructura de Módulos

```
backend/src/modules/cotizaciones/
├── cotizaciones.module.ts
├── cotizaciones.controller.ts
├── cotizaciones.service.ts
├── entities/
│   ├── cotizacion.entity.ts
│   ├── cotizacion-item.entity.ts
│   ├── cotizacion-documento.entity.ts
│   └── cotizacion-historial.entity.ts
├── dto/
│   ├── create-cotizacion.dto.ts
│   ├── update-cotizacion.dto.ts
│   ├── cambiar-estado.dto.ts
│   └── filter-cotizacion.dto.ts
├── guards/
│   └── cotizacion-permisos.guard.ts
└── services/
    ├── cotizacion-pdf.service.ts
    ├── cotizacion-email.service.ts
    └── cotizacion-conversion.service.ts
```

### 4.2 Servicio Principal

```typescript
@Injectable()
export class CotizacionesService {
  constructor(
    @InjectRepository(Cotizacion)
    private cotizacionRepo: Repository<Cotizacion>,
    private pdfService: CotizacionPdfService,
    private emailService: CotizacionEmailService,
    private conversionService: CotizacionConversionService,
    private activityLogService: ActivityLogsService
  ) {}

  async create(dto: CreateCotizacionDto, user: User): Promise<Cotizacion> {
    const codigo = await this.generarCodigo();
    
    const cotizacion = this.cotizacionRepo.create({
      ...dto,
      codigo,
      estado: EstadoCotizacion.BORRADOR,
      creadoPor: user,
      subtotal: this.calcularSubtotal(dto.items),
      total: this.calcularTotal(dto.items, dto.iva)
    });

    const saved = await this.cotizacionRepo.save(cotizacion);
    
    await this.registrarHistorial(saved, AccionHistorial.CREACION, user);
    await this.activityLogService.log('cotizacion_creada', user, saved.id);
    
    return saved;
  }

  async cambiarEstado(
    id: string,
    nuevoEstado: EstadoCotizacion,
    user: User,
    comentario?: string
  ): Promise<Cotizacion> {
    const cotizacion = await this.findOne(id);
    
    this.validarTransicion(cotizacion.estado, nuevoEstado);
    
    const estadoAnterior = cotizacion.estado;
    cotizacion.estado = nuevoEstado;
    
    if (nuevoEstado === EstadoCotizacion.APROBADA) {
      cotizacion.aprobadoPor = user;
      cotizacion.fechaAprobacion = new Date();
    }
    
    const updated = await this.cotizacionRepo.save(cotizacion);
    
    await this.registrarHistorial(
      updated,
      AccionHistorial.CAMBIO_ESTADO,
      user,
      estadoAnterior,
      nuevoEstado,
      comentario
    );
    
    await this.emailService.notificarCambioEstado(updated, user);
    
    return updated;
  }

  async convertirAPedido(id: string, user: User): Promise<Pedido> {
    const cotizacion = await this.findOne(id);
    
    if (cotizacion.estado !== EstadoCotizacion.APROBADA) {
      throw new BadRequestException('Solo se pueden convertir cotizaciones aprobadas');
    }
    
    const pedido = await this.conversionService.convertirAPedido(cotizacion, user);
    
    await this.cambiarEstado(id, EstadoCotizacion.CONVERTIDA, user, `Convertida a pedido ${pedido.codigo}`);
    
    return pedido;
  }

  async exportarPDF(id: string): Promise<Buffer> {
    const cotizacion = await this.findOne(id);
    return this.pdfService.generar(cotizacion);
  }

  private validarTransicion(actual: EstadoCotizacion, nuevo: EstadoCotizacion): void {
    const transicionesValidas = {
      [EstadoCotizacion.BORRADOR]: [EstadoCotizacion.PENDIENTE],
      [EstadoCotizacion.PENDIENTE]: [EstadoCotizacion.REVISION, EstadoCotizacion.RECHAZADA],
      [EstadoCotizacion.REVISION]: [EstadoCotizacion.APROBADA, EstadoCotizacion.RECHAZADA],
      [EstadoCotizacion.APROBADA]: [EstadoCotizacion.CONVERTIDA, EstadoCotizacion.VENCIDA],
    };
    
    if (!transicionesValidas[actual]?.includes(nuevo)) {
      throw new BadRequestException(`Transición no permitida: ${actual} → ${nuevo}`);
    }
  }

  private async generarCodigo(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.cotizacionRepo.count({
      where: { codigo: Like(`COT-${year}-%`) }
    });
    return `COT-${year}-${String(count + 1).padStart(4, '0')}`;
  }
}
```

### 4.3 Controlador

```typescript
@Controller('cotizaciones')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CotizacionesController {
  constructor(private readonly service: CotizacionesService) {}

  @Post()
  @Roles('admin', 'supervisor', 'vendedor')
  create(@Body() dto: CreateCotizacionDto, @CurrentUser() user: User) {
    return this.service.create(dto, user);
  }

  @Get()
  findAll(@Query() filters: FilterCotizacionDto) {
    return this.service.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'supervisor', 'vendedor')
  update(@Param('id') id: string, @Body() dto: UpdateCotizacionDto, @CurrentUser() user: User) {
    return this.service.update(id, dto, user);
  }

  @Post(':id/cambiar-estado')
  @Roles('admin', 'supervisor')
  cambiarEstado(
    @Param('id') id: string,
    @Body() dto: CambiarEstadoDto,
    @CurrentUser() user: User
  ) {
    return this.service.cambiarEstado(id, dto.estado, user, dto.comentario);
  }

  @Post(':id/convertir-pedido')
  @Roles('admin', 'supervisor')
  convertirAPedido(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.convertirAPedido(id, user);
  }

  @Get(':id/pdf')
  async exportarPDF(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.service.exportarPDF(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=cotizacion-${id}.pdf`
    });
    res.send(buffer);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.remove(id, user);
  }
}
```

## 5. Frontend Angular

### 5.1 Estructura de Componentes

```
frontend/src/app/modules/cotizaciones/
├── cotizaciones.module.ts
├── cotizaciones-routing.module.ts
├── components/
│   ├── cotizacion-list/
│   ├── cotizacion-form/
│   ├── cotizacion-view/
│   ├── cotizacion-items-table/
│   ├── cotizacion-timeline/
│   └── cotizacion-estado-badge/
├── services/
│   └── cotizaciones.service.ts
└── models/
    └── cotizacion.model.ts
```

### 5.2 Servicio Angular

```typescript
@Injectable({ providedIn: 'root' })
export class CotizacionesService {
  private apiUrl = `${environment.apiUrl}/cotizaciones`;

  constructor(private http: HttpClient) {}

  getAll(filters?: any): Observable<Cotizacion[]> {
    return this.http.get<Cotizacion[]>(this.apiUrl, { params: filters });
  }

  getById(id: string): Observable<Cotizacion> {
    return this.http.get<Cotizacion>(`${this.apiUrl}/${id}`);
  }

  create(data: CreateCotizacionDto): Observable<Cotizacion> {
    return this.http.post<Cotizacion>(this.apiUrl, data);
  }

  update(id: string, data: UpdateCotizacionDto): Observable<Cotizacion> {
    return this.http.patch<Cotizacion>(`${this.apiUrl}/${id}`, data);
  }

  cambiarEstado(id: string, estado: string, comentario?: string): Observable<Cotizacion> {
    return this.http.post<Cotizacion>(`${this.apiUrl}/${id}/cambiar-estado`, {
      estado,
      comentario
    });
  }

  convertirAPedido(id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/convertir-pedido`, {});
  }

  exportarPDF(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/pdf`, {
      responseType: 'blob'
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

### 5.3 Componente de Listado

```typescript
@Component({
  selector: 'app-cotizacion-list',
  templateUrl: './cotizacion-list.component.html',
  styleUrls: ['./cotizacion-list.component.css']
})
export class CotizacionListComponent implements OnInit {
  cotizaciones: Cotizacion[] = [];
  filtros = {
    estado: '',
    clienteId: '',
    fechaDesde: '',
    fechaHasta: ''
  };
  
  displayedColumns = ['codigo', 'cliente', 'fecha', 'total', 'estado', 'acciones'];

  constructor(
    private service: CotizacionesService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.service.getAll(this.filtros).subscribe(data => {
      this.cotizaciones = data;
    });
  }

  crear(): void {
    const dialogRef = this.dialog.open(CotizacionFormComponent, {
      width: '900px',
      data: { modo: 'crear' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.cargar();
    });
  }

  editar(cotizacion: Cotizacion): void {
    if (cotizacion.estado !== 'borrador') {
      this.snackBar.open('Solo se pueden editar cotizaciones en borrador', 'Cerrar', {
        duration: 3000
      });
      return;
    }

    const dialogRef = this.dialog.open(CotizacionFormComponent, {
      width: '900px',
      data: { modo: 'editar', cotizacion }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.cargar();
    });
  }

  cambiarEstado(cotizacion: Cotizacion, nuevoEstado: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titulo: 'Cambiar Estado',
        mensaje: `¿Confirmar cambio a ${nuevoEstado}?`,
        requiereComentario: true
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.service.cambiarEstado(cotizacion.id, nuevoEstado, result.comentario)
          .subscribe(() => {
            this.snackBar.open('Estado actualizado', 'Cerrar', { duration: 3000 });
            this.cargar();
          });
      }
    });
  }

  descargarPDF(id: string): void {
    this.service.exportarPDF(id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cotizacion-${id}.pdf`;
      a.click();
    });
  }
}
```

## 6. Buenas Prácticas

### 6.1 Seguridad
- **Autorización por roles**: Vendedores crean, supervisores aprueban
- **Validación de transiciones**: Prevenir cambios de estado inválidos
- **Auditoría completa**: Registrar todas las acciones en historial
- **Firma digital**: Opcional para aprobaciones formales

### 6.2 Performance
- **Paginación**: Implementar en listados grandes
- **Índices DB**: En campos `codigo`, `cliente_id`, `estado`, `fechaEmision`
- **Carga lazy**: Items y documentos solo cuando se necesiten
- **Cache**: Redis para cotizaciones frecuentemente consultadas

### 6.3 UX/UI
- **Indicadores visuales**: Badges de color por estado
- **Timeline**: Mostrar historial de cambios visualmente
- **Validación en tiempo real**: Cálculos automáticos de totales
- **Autoguardado**: Guardar borradores automáticamente

### 6.4 Integraciones
- **Clientes**: Vincular con módulo de clientes existente
- **Proyectos**: Asociar cotizaciones a obras específicas
- **Equipos**: Catálogo de equipos disponibles con precios
- **Inventario**: Verificar disponibilidad antes de cotizar
- **Facturación**: Conversión automática a facturas

## 7. Migraciones de Base de Datos

```typescript
// migration/1234567890-CreateCotizaciones.ts
export class CreateCotizaciones1234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'cotizaciones',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, default: 'uuid_generate_v4()' },
        { name: 'codigo', type: 'varchar', isUnique: true },
        { name: 'estado', type: 'enum', enum: ['borrador', 'pendiente', 'revision', 'aprobada', 'rechazada', 'vencida', 'convertida'] },
        { name: 'cliente_id', type: 'uuid' },
        { name: 'proyecto_id', type: 'uuid', isNullable: true },
        { name: 'fecha_emision', type: 'date' },
        { name: 'fecha_vencimiento', type: 'date' },
        { name: 'subtotal', type: 'decimal', precision: 12, scale: 2 },
        { name: 'iva', type: 'decimal', precision: 5, scale: 2 },
        { name: 'total', type: 'decimal', precision: 12, scale: 2 },
        { name: 'observaciones', type: 'text', isNullable: true },
        { name: 'terminos_condiciones', type: 'text', isNullable: true },
        { name: 'creado_por_id', type: 'uuid' },
        { name: 'aprobado_por_id', type: 'uuid', isNullable: true },
        { name: 'fecha_aprobacion', type: 'timestamp', isNullable: true },
        { name: 'created_at', type: 'timestamp', default: 'now()' },
        { name: 'updated_at', type: 'timestamp', default: 'now()' }
      ]
    }));

    await queryRunner.createForeignKey('cotizaciones', new TableForeignKey({
      columnNames: ['cliente_id'],
      referencedTableName: 'clientes',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT'
    }));

    await queryRunner.createIndex('cotizaciones', new TableIndex({
      name: 'IDX_COTIZACION_CODIGO',
      columnNames: ['codigo']
    }));

    await queryRunner.createIndex('cotizaciones', new TableIndex({
      name: 'IDX_COTIZACION_ESTADO',
      columnNames: ['estado']
    }));
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('cotizaciones');
  }
}
```

## 8. Testing

### 8.1 Tests Unitarios (Backend)

```typescript
describe('CotizacionesService', () => {
  it('debe crear una cotización en estado BORRADOR', async () => {
    const dto = { clienteId: '123', items: [...] };
    const result = await service.create(dto, mockUser);
    
    expect(result.estado).toBe(EstadoCotizacion.BORRADOR);
    expect(result.codigo).toMatch(/COT-\d{4}-\d{4}/);
  });

  it('debe rechazar transición inválida', async () => {
    const cotizacion = { estado: EstadoCotizacion.BORRADOR };
    
    await expect(
      service.cambiarEstado(cotizacion.id, EstadoCotizacion.APROBADA, mockUser)
    ).rejects.toThrow('Transición no permitida');
  });
});
```

### 8.2 Tests E2E (Frontend)

```typescript
describe('Cotizaciones Flow', () => {
  it('debe completar flujo de aprobación', () => {
    cy.visit('/cotizaciones');
    cy.get('[data-test="btn-crear"]').click();
    
    // Llenar formulario
    cy.get('[formControlName="clienteId"]').select('Cliente Test');
    cy.get('[data-test="btn-agregar-item"]').click();
    cy.get('[data-test="btn-guardar"]').click();
    
    // Verificar creación
    cy.contains('COT-2025-').should('exist');
    
    // Cambiar a pendiente
    cy.get('[data-test="btn-enviar"]').click();
    cy.get('[data-test="badge-estado"]').should('contain', 'Pendiente');
  });
});
```

## 9. Roadmap de Implementación

### Fase 1: Backend Core (1 semana)
1. Crear entidades y migraciones
2. Implementar servicio básico CRUD
3. Configurar controlador con guards
4. Tests unitarios

### Fase 2: Frontend Base (1 semana)
1. Crear módulo y routing
2. Componente de listado con filtros
3. Formulario de creación/edición
4. Vista de detalle

### Fase 3: Flujo de Estados (3 días)
1. Implementar máquina de estados
2. Componente de timeline
3. Notificaciones por email
4. Validaciones de permisos

### Fase 4: Características Avanzadas (1 semana)
1. Generación de PDF
2. Gestión de documentos adjuntos
3. Conversión a pedidos/facturas
4. Dashboard de métricas

### Fase 5: Optimización (3 días)
1. Performance tuning
2. Tests E2E
3. Documentación de usuario
4. Deploy a producción

---

**Autor**: Sistema ERP Grúas  
**Fecha**: Diciembre 2025  
**Versión**: 1.0
