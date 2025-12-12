# 🔄 Flujo de Estados - Módulo de Cotizaciones

## 📊 Diagrama de Estados

```
┌─────────────┐
│  BORRADOR   │ ◄─────────────────┐
└──────┬──────┘                   │
       │                          │
       │ enviar()                 │
       ▼                          │
┌─────────────┐           ┌──────┴──────┐
│  PENDIENTE  │──────────►│   REVISION  │
└──────┬──────┘  devolver └─────────────┘
       │         para edición
       │
       │ aprobar() / rechazar()
       ▼
    ┌──┴──┐
    │     │
    ▼     ▼
┌─────────────┐    ┌─────────────┐
│  APROBADA   │    │  RECHAZADA  │
└──────┬──────┘    └─────────────┘
       │
       │ convertir()
       ▼
┌─────────────┐
│ CONVERTIDA  │
└─────────────┘
       │
       │ (vencimiento automático)
       ▼
┌─────────────┐
│   VENCIDA   │
└─────────────┘
```

---

## 🎯 Estados Disponibles

### 1. **BORRADOR**
- **Descripción**: Cotización en creación, no enviada
- **Visible para**: Creador, Administrador
- **Acciones permitidas**:
  - ✅ Editar todos los campos
  - ✅ Agregar/eliminar ítems
  - ✅ Eliminar cotización
  - ✅ Enviar a aprobación
- **Color UI**: Gris (#6c757d)
- **Icono**: 📝

### 2. **PENDIENTE**
- **Descripción**: Enviada y esperando aprobación
- **Visible para**: Creador, Aprobadores, Administrador
- **Acciones permitidas**:
  - ✅ Ver detalles
  - ✅ Aprobar (solo aprobadores)
  - ✅ Rechazar (solo aprobadores)
  - ✅ Devolver para revisión (solo aprobadores)
  - ✅ Agregar comentarios
  - ❌ Editar (bloqueado)
- **Color UI**: Amarillo (#ffc107)
- **Icono**: ⏳

### 3. **REVISION**
- **Descripción**: Devuelta al creador para correcciones
- **Visible para**: Creador, Aprobadores, Administrador
- **Acciones permitidas**:
  - ✅ Editar campos específicos (según comentarios)
  - ✅ Agregar/modificar ítems
  - ✅ Reenviar a aprobación
  - ✅ Ver comentarios de revisión
- **Color UI**: Naranja (#fd7e14)
- **Icono**: 🔄

### 4. **APROBADA**
- **Descripción**: Aprobada y lista para enviar al cliente
- **Visible para**: Todos los roles
- **Acciones permitidas**:
  - ✅ Ver detalles
  - ✅ Generar PDF
  - ✅ Enviar al cliente
  - ✅ Convertir a orden/factura
  - ✅ Crear nueva versión (si requiere cambios)
  - ❌ Editar (bloqueado)
- **Color UI**: Verde (#28a745)
- **Icono**: ✅

### 5. **RECHAZADA**
- **Descripción**: Rechazada por aprobador
- **Visible para**: Creador, Aprobadores, Administrador
- **Acciones permitidas**:
  - ✅ Ver detalles y motivo de rechazo
  - ✅ Duplicar para crear nueva cotización
  - ❌ Editar (bloqueado)
  - ❌ Reenviar (debe crear nueva)
- **Color UI**: Rojo (#dc3545)
- **Icono**: ❌

### 6. **CONVERTIDA**
- **Descripción**: Convertida a orden de compra o factura
- **Visible para**: Todos los roles
- **Acciones permitidas**:
  - ✅ Ver detalles
  - ✅ Ver documento relacionado (orden/factura)
  - ❌ Editar (bloqueado)
  - ❌ Modificar estado
- **Color UI**: Azul (#007bff)
- **Icono**: 📄

### 7. **VENCIDA**
- **Descripción**: Fecha de vigencia expirada
- **Visible para**: Todos los roles
- **Acciones permitidas**:
  - ✅ Ver detalles
  - ✅ Duplicar para crear nueva cotización
  - ✅ Extender vigencia (solo admin)
  - ❌ Editar (bloqueado)
- **Color UI**: Gris oscuro (#343a40)
- **Icono**: ⏰

---

## 👥 Roles y Permisos

### **Rol: Comercial (Vendedor)**
```typescript
permisos: {
  crear: true,
  editar: ['borrador', 'revision'], // Solo sus propias cotizaciones
  eliminar: ['borrador'], // Solo sus propias cotizaciones
  enviar: ['borrador', 'revision'],
  ver: ['todas_propias'], // Solo las que creó
  aprobar: false,
  rechazar: false,
  convertir: false
}
```

**Acciones**:
- ✅ Crear cotizaciones
- ✅ Editar en estado BORRADOR y REVISION
- ✅ Enviar a aprobación
- ✅ Ver solo sus cotizaciones
- ✅ Agregar comentarios
- ✅ Duplicar cotizaciones

### **Rol: Finanzas/Contabilidad**
```typescript
permisos: {
  crear: false,
  editar: false,
  eliminar: false,
  enviar: false,
  ver: ['todas'], // Todas las cotizaciones
  aprobar: true,
  rechazar: true,
  devolver: true, // Devolver para revisión
  convertir: false
}
```

**Acciones**:
- ✅ Ver todas las cotizaciones
- ✅ Aprobar cotizaciones
- ✅ Rechazar cotizaciones
- ✅ Devolver para revisión
- ✅ Agregar comentarios de aprobación
- ✅ Ver historial completo

### **Rol: Oficina Técnica (Jefe)**
```typescript
permisos: {
  crear: true,
  editar: ['borrador', 'revision', 'pendiente'], // Puede editar cualquiera
  eliminar: ['borrador'],
  enviar: true,
  ver: ['todas'],
  aprobar: true,
  rechazar: true,
  devolver: true,
  convertir: true
}
```

**Acciones**:
- ✅ Todas las acciones de Comercial
- ✅ Todas las acciones de Finanzas
- ✅ Editar cotizaciones en PENDIENTE (casos especiales)
- ✅ Convertir a orden/factura
- ✅ Ver todas las cotizaciones del equipo

### **Rol: Administrador**
```typescript
permisos: {
  crear: true,
  editar: ['todos_estados'],
  eliminar: ['todos_estados'],
  enviar: true,
  ver: ['todas'],
  aprobar: true,
  rechazar: true,
  devolver: true,
  convertir: true,
  extender_vigencia: true,
  restaurar: true // Restaurar cotizaciones eliminadas
}
```

**Acciones**:
- ✅ **TODAS** las acciones sin restricciones
- ✅ Editar en cualquier estado
- ✅ Eliminar en cualquier estado
- ✅ Extender fecha de vigencia
- ✅ Restaurar cotizaciones eliminadas (soft delete)
- ✅ Ver auditoría completa

---

## 🔄 Reglas de Transición de Estados

### **1. BORRADOR → PENDIENTE**
```typescript
transicion: 'enviar'
condiciones: {
  - Debe tener al menos 1 ítem
  - Todos los campos obligatorios completos
  - Cliente válido seleccionado
  - Fecha de vigencia > fecha actual
  - Subtotal > 0
}
roles_permitidos: ['comercial', 'oficina_tecnica', 'administrador']
notificaciones: {
  destinatarios: ['finanzas', 'oficina_tecnica'],
  tipo: 'nueva_cotizacion_pendiente',
  mensaje: 'Nueva cotización {codigo} requiere aprobación'
}
```

### **2. PENDIENTE → APROBADA**
```typescript
transicion: 'aprobar'
condiciones: {
  - Usuario debe tener rol aprobador
  - Puede agregar comentario de aprobación (opcional)
  - Se registra fecha y usuario que aprobó
}
roles_permitidos: ['finanzas', 'oficina_tecnica', 'administrador']
notificaciones: {
  destinatarios: ['creador', 'comercial'],
  tipo: 'cotizacion_aprobada',
  mensaje: 'Cotización {codigo} ha sido aprobada'
}
acciones_automaticas: {
  - Registrar en historial
  - Guardar snapshot en versiones
  - Actualizar fecha_aprobacion
  - Asignar aprobado_por_id
}
```

### **3. PENDIENTE → RECHAZADA**
```typescript
transicion: 'rechazar'
condiciones: {
  - Usuario debe tener rol aprobador
  - OBLIGATORIO: Comentario con motivo de rechazo
  - Se registra fecha y usuario que rechazó
}
roles_permitidos: ['finanzas', 'oficina_tecnica', 'administrador']
notificaciones: {
  destinatarios: ['creador'],
  tipo: 'cotizacion_rechazada',
  mensaje: 'Cotización {codigo} ha sido rechazada. Motivo: {motivo}',
  prioridad: 'alta'
}
acciones_automaticas: {
  - Registrar en historial con motivo
  - Crear comentario automático con motivo
  - Notificar al creador
}
```

### **4. PENDIENTE → REVISION**
```typescript
transicion: 'devolver_para_revision'
condiciones: {
  - Usuario debe tener rol aprobador
  - OBLIGATORIO: Comentario con cambios solicitados
  - Se especifican campos a corregir
}
roles_permitidos: ['finanzas', 'oficina_tecnica', 'administrador']
notificaciones: {
  destinatarios: ['creador'],
  tipo: 'cotizacion_en_revision',
  mensaje: 'Cotización {codigo} requiere correcciones',
  prioridad: 'media'
}
acciones_automaticas: {
  - Registrar en historial
  - Crear comentario con cambios solicitados
  - Desbloquear edición para creador
}
```

### **5. REVISION → PENDIENTE**
```typescript
transicion: 'reenviar'
condiciones: {
  - Debe ser el creador original
  - Debe agregar comentario explicando cambios
  - Se crea nueva versión automáticamente
}
roles_permitidos: ['creador', 'administrador']
notificaciones: {
  destinatarios: ['aprobadores'],
  tipo: 'cotizacion_reenviada',
  mensaje: 'Cotización {codigo} ha sido corregida y reenviada'
}
acciones_automaticas: {
  - Incrementar numero_version
  - Guardar snapshot anterior
  - Registrar cambios en historial
}
```

### **6. APROBADA → CONVERTIDA**
```typescript
transicion: 'convertir'
condiciones: {
  - Cotización debe estar aprobada
  - Especificar tipo: 'orden_compra' | 'factura'
  - Vincular con documento generado
}
roles_permitidos: ['oficina_tecnica', 'facturacion', 'administrador']
notificaciones: {
  destinatarios: ['creador', 'finanzas'],
  tipo: 'cotizacion_convertida',
  mensaje: 'Cotización {codigo} convertida a {tipo_documento}'
}
acciones_automaticas: {
  - Crear documento relacionado
  - Actualizar estado
  - Registrar en historial
  - Bloquear edición permanente
}
```

### **7. APROBADA → VENCIDA (Automático)**
```typescript
transicion: 'vencer'
condiciones: {
  - fecha_vigencia < fecha_actual
  - estado = 'aprobada'
  - NO ha sido convertida
}
trigger: 'cron_job_diario' // Se ejecuta automáticamente
notificaciones: {
  destinatarios: ['creador', 'comercial'],
  tipo: 'cotizacion_vencida',
  mensaje: 'Cotización {codigo} ha vencido'
}
acciones_automaticas: {
  - Cambiar estado a 'vencida'
  - Registrar en historial
  - Enviar notificación
}
```

---

## 📝 Gestión de Versiones

### **¿Cuándo se crea una nueva versión?**

1. **Al enviar a aprobación** (BORRADOR → PENDIENTE)
   - Se guarda snapshot completo
   - Versión 1.0

2. **Al reenviar después de revisión** (REVISION → PENDIENTE)
   - Se incrementa versión (1.0 → 1.1)
   - Se guardan cambios realizados

3. **Al aprobar** (PENDIENTE → APROBADA)
   - Se guarda versión final aprobada
   - Se marca como "versión oficial"

4. **Al crear nueva versión manualmente**
   - Desde cotización aprobada
   - Permite modificaciones sin afectar original
   - Nueva versión 2.0

### **Estructura de Versionado**

```typescript
interface CotizacionVersion {
  id: number;
  cotizacion_id: number;
  numero_version: number; // 1, 2, 3...
  motivo: string; // "Corrección de precios", "Cambio de cliente", etc.
  descripcion_cambios: string;
  datos_cotizacion: JSON; // Snapshot completo de la cotización
  items_cotizacion: JSON; // Snapshot de todos los ítems
  creado_por_id: number;
  fecha_version: timestamp;
}
```

### **Ejemplo de Flujo de Versiones**

```
Versión 1.0 - BORRADOR
  ↓ (enviar)
Versión 1.0 - PENDIENTE
  ↓ (devolver para revisión)
Versión 1.0 - REVISION
  ↓ (reenviar con cambios)
Versión 1.1 - PENDIENTE
  ↓ (aprobar)
Versión 1.1 - APROBADA ✅

// Cliente solicita cambios después de aprobada
Versión 2.0 - BORRADOR (nueva versión)
  ↓ (enviar)
Versión 2.0 - PENDIENTE
  ↓ (aprobar)
Versión 2.0 - APROBADA ✅
```

---

## 💬 Gestión de Comentarios

### **Tipos de Comentarios**

1. **GENERAL**
   - Comentarios internos del equipo
   - Visible para todos los usuarios internos
   - No se incluye en PDF para cliente

2. **REVISION**
   - Comentarios de cambios solicitados
   - Creados automáticamente al devolver para revisión
   - Destacados en UI

3. **APROBACION**
   - Comentarios al aprobar
   - Opcional
   - Registra observaciones del aprobador

4. **RECHAZO**
   - Comentarios al rechazar
   - **OBLIGATORIO**
   - Debe explicar motivo de rechazo

5. **INTERNO**
   - Notas privadas
   - Solo visible para creador y administradores
   - No se comparte con otros roles

6. **CLIENTE**
   - Comentarios para incluir en PDF
   - Visible para el cliente
   - Requiere aprobación antes de enviar

### **Sistema de Threading (Respuestas)**

```typescript
interface Comentario {
  id: number;
  cotizacion_id: number;
  comentario: string;
  tipo: 'general' | 'revision' | 'aprobacion' | 'rechazo' | 'interno' | 'cliente';
  es_interno: boolean;
  es_importante: boolean; // Se destaca en UI
  autor_id: number;
  respuesta_a_id: number | null; // ID del comentario al que responde
  created_at: timestamp;
}
```

**Ejemplo de Threading**:
```
💬 Juan Pérez (Comercial) - 10:30
   "Cotización lista para revisión"
   
   └─ 💬 María González (Finanzas) - 11:15
      "El precio del ítem 3 parece alto, favor revisar"
      
      └─ 💬 Juan Pérez (Comercial) - 11:45
         "Precio corregido según tarifa actualizada"
```

---

## 🔔 Sistema de Notificaciones

### **Canales de Notificación**

1. **In-App** (Dentro de la aplicación)
   - Badge en icono de notificaciones
   - Lista de notificaciones no leídas
   - Enlace directo a la cotización

2. **Email**
   - Resumen diario de cotizaciones pendientes
   - Notificación inmediata de cambios importantes
   - Template personalizado por tipo

3. **SMS** (Opcional - para casos urgentes)
   - Solo para aprobaciones urgentes
   - Configurable por usuario

### **Eventos que Generan Notificaciones**

| Evento | Destinatarios | Prioridad | Canales |
|--------|--------------|-----------|---------|
| Nueva cotización creada | Creador | Baja | In-App |
| Cotización enviada a aprobación | Aprobadores | Media | In-App + Email |
| Cotización aprobada | Creador | Alta | In-App + Email |
| Cotización rechazada | Creador | Alta | In-App + Email + SMS |
| Devuelta para revisión | Creador | Media | In-App + Email |
| Comentario agregado | Participantes | Baja | In-App |
| Cotización por vencer (7 días) | Creador + Comercial | Media | In-App + Email |
| Cotización vencida | Creador + Comercial | Alta | In-App + Email |
| Cotización convertida | Creador + Finanzas | Media | In-App + Email |

### **Configuración de Notificaciones por Usuario**

```typescript
interface NotificacionPreferencias {
  usuario_id: number;
  notificar_email: boolean;
  notificar_sms: boolean;
  frecuencia_resumen: 'inmediato' | 'diario' | 'semanal';
  eventos_suscritos: string[]; // ['aprobacion', 'rechazo', 'vencimiento']
}
```

---

## 🔐 Reglas de Seguridad y Auditoría

### **Auditoría Automática**

Todos los cambios se registran en `cotizacion_historial`:

```typescript
interface HistorialRegistro {
  accion: 'creacion' | 'modificacion' | 'cambio_estado' | 'aprobacion' | 'rechazo' | 'conversion' | 'comentario' | 'revision';
  estado_anterior: string | null;
  estado_nuevo: string | null;
  campos_modificados: JSON; // { campo: { anterior: X, nuevo: Y } }
  realizado_por_id: number;
  ip_address: string;
  user_agent: string;
  fecha: timestamp;
}
```

### **Campos Auditados**

- ✅ Cambios de estado
- ✅ Modificaciones de ítems (agregar, editar, eliminar)
- ✅ Cambios en totales
- ✅ Cambios de cliente
- ✅ Modificaciones de fechas
- ✅ Aprobaciones y rechazos
- ✅ Comentarios agregados
- ✅ Documentos adjuntos

### **Restricciones de Seguridad**

1. **Soft Delete**
   - Las cotizaciones nunca se eliminan físicamente
   - Se marca `deleted_at` con timestamp
   - Solo admin puede restaurar

2. **Bloqueo de Edición**
   - Estados PENDIENTE, APROBADA, RECHAZADA, CONVERTIDA, VENCIDA son read-only
   - Excepto para administrador

3. **Validación de Permisos**
   - Cada acción valida rol del usuario
   - Se registra intento de acceso no autorizado
   - Se notifica a administrador

4. **Integridad de Datos**
   - No se pueden eliminar ítems de cotizaciones aprobadas
   - Los totales se recalculan automáticamente
   - Las foreign keys previenen eliminaciones inconsistentes

---

## 🚀 Implementación en NestJS

### **Servicio de Estados**

```typescript
// cotizaciones-estado.service.ts
@Injectable()
export class CotizacionesEstadoService {
  
  async cambiarEstado(
    cotizacionId: number,
    nuevoEstado: EstadoCotizacion,
    usuarioId: number,
    comentario?: string
  ): Promise<Cotizacion> {
    // 1. Validar transición permitida
    await this.validarTransicion(cotizacionId, nuevoEstado, usuarioId);
    
    // 2. Ejecutar acciones pre-transición
    await this.ejecutarPreTransicion(cotizacionId, nuevoEstado);
    
    // 3. Actualizar estado
    const cotizacion = await this.actualizarEstado(cotizacionId, nuevoEstado);
    
    // 4. Registrar en historial
    await this.registrarCambioEstado(cotizacion, usuarioId, comentario);
    
    // 5. Ejecutar acciones post-transición
    await this.ejecutarPostTransicion(cotizacion, nuevoEstado);
    
    // 6. Enviar notificaciones
    await this.enviarNotificaciones(cotizacion, nuevoEstado);
    
    return cotizacion;
  }
  
  private async validarTransicion(
    cotizacionId: number,
    nuevoEstado: EstadoCotizacion,
    usuarioId: number
  ): Promise<void> {
    const cotizacion = await this.findOne(cotizacionId);
    const usuario = await this.usuariosService.findOne(usuarioId);
    
    // Validar que la transición sea permitida
    const transicionesPermitidas = this.obtenerTransicionesPermitidas(
      cotizacion.estado
    );
    
    if (!transicionesPermitidas.includes(nuevoEstado)) {
      throw new BadRequestException(
        `No se puede cambiar de ${cotizacion.estado} a ${nuevoEstado}`
      );
    }
    
    // Validar permisos del usuario
    if (!this.tienePermiso(usuario.rol, cotizacion.estado, nuevoEstado)) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción'
      );
    }
    
    // Validaciones específicas por transición
    await this.validarCondicionesTransicion(cotizacion, nuevoEstado);
  }
  
  private obtenerTransicionesPermitidas(
    estadoActual: EstadoCotizacion
  ): EstadoCotizacion[] {
    const transiciones = {
      borrador: ['pendiente'],
      pendiente: ['aprobada', 'rechazada', 'revision'],
      revision: ['pendiente'],
      aprobada: ['convertida', 'vencida'],
      rechazada: [],
      convertida: [],
      vencida: []
    };
    
    return transiciones[estadoActual] || [];
  }
}
```

### **Guard de Permisos**

```typescript
// cotizaciones-permisos.guard.ts
@Injectable()
export class CotizacionesPermisosGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const usuario = request.user;
    const accion = request.params.accion;
    const cotizacionId = request.params.id;
    
    return this.validarPermiso(usuario, accion, cotizacionId);
  }
  
  private validarPermiso(
    usuario: Usuario,
    accion: string,
    cotizacionId: number
  ): boolean {
    const permisos = this.obtenerPermisosPorRol(usuario.rol);
    
    // Validar permiso básico
    if (!permisos[accion]) {
      return false;
    }
    
    // Validaciones adicionales según rol
    if (usuario.rol === 'comercial') {
      // Comercial solo puede editar sus propias cotizaciones
      return this.esCreadoPorUsuario(cotizacionId, usuario.id);
    }
    
    return true;
  }
}
```

---

## 📋 Checklist de Implementación

### **Backend (NestJS)**

- [ ] Crear enums para estados
- [ ] Implementar servicio de gestión de estados
- [ ] Crear guards de permisos por rol
- [ ] Implementar sistema de versionado
- [ ] Crear servicio de comentarios
- [ ] Implementar sistema de notificaciones
- [ ] Crear endpoints para cada transición
- [ ] Implementar validaciones de negocio
- [ ] Crear job para vencimiento automático
- [ ] Implementar auditoría completa

### **Frontend (Angular)**

- [ ] Crear componente de flujo de estados (visual)
- [ ] Implementar botones de acción según estado
- [ ] Crear modal de aprobación/rechazo
- [ ] Implementar sistema de comentarios con threading
- [ ] Crear panel de notificaciones
- [ ] Implementar vista de historial de cambios
- [ ] Crear comparador de versiones
- [ ] Implementar permisos en UI según rol
- [ ] Crear indicadores visuales de estado
- [ ] Implementar filtros por estado

### **Base de Datos**

- [x] Tabla cotizaciones con campo estado
- [x] Tabla cotizacion_historial
- [x] Tabla cotizacion_comentarios
- [x] Tabla cotizacion_versiones
- [x] Triggers para auditoría
- [ ] Job para vencimiento automático
- [ ] Índices para optimización

---

## 🎨 Guía de UI/UX

### **Indicadores Visuales de Estado**

```html
<!-- Badge de estado -->
<span class="badge badge-{{ estado | estadoColor }}">
  {{ estado | estadoLabel }}
</span>

<!-- Timeline de estados -->
<div class="timeline">
  <div class="timeline-item completed">
    <span class="timeline-icon">📝</span>
    <span class="timeline-label">Borrador</span>
    <span class="timeline-date">12/12/2025 10:30</span>
  </div>
  <div class="timeline-item completed">
    <span class="timeline-icon">⏳</span>
    <span class="timeline-label">Pendiente</span>
    <span class="timeline-date">12/12/2025 11:00</span>
  </div>
  <div class="timeline-item active">
    <span class="timeline-icon">✅</span>
    <span class="timeline-label">Aprobada</span>
    <span class="timeline-date">12/12/2025 14:30</span>
  </div>
</div>
```

### **Botones de Acción Contextuales**

```typescript
// Mostrar botones según estado y rol
getBotonesAccion(cotizacion: Cotizacion, usuario: Usuario): AccionBoton[] {
  const botones: AccionBoton[] = [];
  
  if (cotizacion.estado === 'borrador' && this.puedeEditar(usuario, cotizacion)) {
    botones.push({ label: 'Editar', icon: 'edit', accion: 'editar' });
    botones.push({ label: 'Enviar', icon: 'send', accion: 'enviar', color: 'primary' });
  }
  
  if (cotizacion.estado === 'pendiente' && this.puedeAprobar(usuario)) {
    botones.push({ label: 'Aprobar', icon: 'check', accion: 'aprobar', color: 'success' });
    botones.push({ label: 'Rechazar', icon: 'close', accion: 'rechazar', color: 'danger' });
    botones.push({ label: 'Devolver', icon: 'undo', accion: 'devolver', color: 'warning' });
  }
  
  return botones;
}
```

---

## 📚 Recursos Adicionales

- [Diagrama de flujo completo (Mermaid)](./diagramas/flujo-estados.mmd)
- [Matriz de permisos detallada](./docs/matriz-permisos.xlsx)
- [Ejemplos de notificaciones](./docs/templates-notificaciones.md)
- [Guía de implementación paso a paso](./docs/guia-implementacion.md)

---

**Última actualización**: 12/12/2025
**Versión**: 1.0
**Autor**: Sistema ERP Grúas
