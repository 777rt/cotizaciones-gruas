# Acciones Rápidas - Módulo de Clientes

## 📋 Resumen de Implementación

Se han implementado **Acciones Rápidas** en el módulo de clientes, proporcionando un menú desplegable moderno e intuitivo con múltiples opciones de gestión para cada cliente.

---

## ✨ Funcionalidades Implementadas

### 1. **Ver Perfil** 👤
- **Descripción**: Navega a la página de edición/detalle del cliente
- **Icono**: `person`
- **Acción**: Redirige a `/clientes/editar/:id`
- **Disponibilidad**: Siempre disponible

### 2. **Contactar** ✉️
- **Descripción**: Abre el cliente de correo predeterminado con un email pre-formateado
- **Icono**: `email`
- **Acción**: 
  - Utiliza `mailto:` para abrir el cliente de correo
  - Pre-llena el asunto con "Contacto - [Nombre Cliente]"
  - Pre-llena el cuerpo con saludo personalizado
  - Usa `contactoEmail` o `email` del cliente
- **Disponibilidad**: Se deshabilita si el cliente no tiene email registrado
- **Validación**: Muestra alerta si no hay email disponible

### 3. **Ver Transacciones** 📊
- **Descripción**: Placeholder para futuras funcionalidades de cotizaciones/proyectos
- **Icono**: `receipt_long`
- **Acción**: Muestra mensaje informativo sobre funcionalidad futura
- **Disponibilidad**: Siempre disponible
- **Futuro**: Se integrará con módulos de:
  - Cotizaciones
  - Proyectos
  - Historial de servicios

### 4. **Suspender/Activar Cuenta** ⚠️✅
- **Descripción**: Cambia el estado de la cuenta del cliente
- **Iconos**: 
  - `block` (para suspender cuenta activa)
  - `check_circle` (para activar cuenta inactiva)
- **Acción**: 
  - Si está activo → Suspende (cambia a 'inactivo')
  - Si está inactivo → Activa (cambia a 'activo')
- **Disponibilidad**: Solo para usuarios con permisos de edición (`canEdit`)
- **Confirmación**: Solicita confirmación antes de ejecutar

### 5. **Exportar Información** 📥
- **Descripción**: Exporta toda la información del cliente en formato JSON
- **Icono**: `download`
- **Acción**: 
  - Genera archivo JSON estructurado con:
    - Información básica (RUT, nombre, razón social, giro, estado)
    - Datos de contacto (emails, teléfonos)
    - Ubicación (dirección, comuna, ciudad, región)
    - Auditoría (creado por, fechas)
    - Metadata de exportación (fecha, usuario exportador)
  - Descarga automáticamente el archivo
  - Nombre del archivo: `cliente_[RUT]_[FECHA].json`
- **Disponibilidad**: Siempre disponible
- **Confirmación**: Muestra mensaje de éxito

### 6. **Eliminar** 🗑️
- **Descripción**: Eliminación permanente del cliente (hard delete)
- **Icono**: `delete_forever`
- **Acción**: Elimina permanentemente el registro del cliente
- **Disponibilidad**: Solo para usuarios con permisos de eliminación (`canDelete`)
- **Confirmación**: Doble confirmación con advertencia de irreversibilidad
- **Validación**: Verifica que no tenga cotizaciones asociadas

---

## 🎨 Características de UX/UI

### Menú Desplegable Moderno
- **Activación**: Click en botón de tres puntos verticales (`more_vert`)
- **Posicionamiento**: Dropdown alineado a la derecha
- **Animación**: Efecto de deslizamiento suave (`slideDown`)
- **Cierre automático**: 
  - Al hacer click fuera del menú
  - Al seleccionar cualquier acción
  - Al cambiar de página

### Estilos Visuales
- **Botón Principal**:
  - Borde sutil en estado normal
  - Hover: Fondo azul primario con elevación
  - Transiciones suaves
  
- **Items del Menú**:
  - Iconos Material Design
  - Texto descriptivo
  - Hover states diferenciados por tipo:
    - Normal: Fondo gris claro, texto azul
    - Warning: Fondo amarillo claro, texto amarillo
    - Danger: Fondo rojo claro, texto rojo
  
- **Separadores**: Líneas divisorias entre secciones lógicas

### Responsive Design
- Adaptable a diferentes tamaños de pantalla
- Z-index optimizado para evitar conflictos
- Posicionamiento absoluto relativo al botón

---

## 🔧 Implementación Técnica

### Componente TypeScript

#### Propiedades Nuevas
```typescript
activeMenuId: number | null = null;
```

#### Métodos Implementados

1. **toggleActionsMenu(clientId: number)**
   - Alterna la visibilidad del menú
   - Solo un menú abierto a la vez

2. **viewProfile(client: Client)**
   - Navegación programática con Router

3. **contactClient(client: Client)**
   - Construcción de URL mailto
   - Validación de email disponible

4. **viewTransactions(client: Client)**
   - Placeholder con mensaje informativo

5. **toggleAccountStatus(client: Client)**
   - Lógica condicional para activar/desactivar
   - Reutiliza métodos existentes

6. **exportClientInfo(client: Client)**
   - Construcción de objeto JSON estructurado
   - Creación de Blob y descarga automática
   - Nombre de archivo dinámico

7. **@HostListener('document:click')**
   - Detecta clicks fuera del menú
   - Cierra el menú automáticamente

### Template HTML

```html
<div class="actions-wrapper">
  <div class="quick-actions-dropdown">
    <button class="btn-actions" (click)="toggleActionsMenu(client.id)">
      <mat-icon>more_vert</mat-icon>
    </button>
    
    <div class="actions-menu" *ngIf="activeMenuId === client.id">
      <!-- Items del menú -->
    </div>
  </div>
</div>
```

### Estilos CSS

- **Dropdown Container**: Posicionamiento relativo
- **Menú**: Posicionamiento absoluto, sombras, animaciones
- **Items**: Flexbox, hover states, transiciones
- **Dividers**: Separadores visuales

---

## 📊 Estructura de Datos Exportados

```json
{
  "informacionBasica": {
    "rut": "12345678-9",
    "nombreFantasia": "Empresa XYZ",
    "razonSocial": "Empresa XYZ SpA",
    "giro": "Construcción",
    "estado": "activo"
  },
  "contacto": {
    "email": "contacto@empresa.cl",
    "telefono": "+56912345678",
    "nombreContacto": "Juan Pérez",
    "emailContacto": "juan@empresa.cl",
    "telefonoContacto": "+56987654321"
  },
  "ubicacion": {
    "direccion": "Av. Principal 123",
    "comuna": "Santiago",
    "ciudad": "Santiago",
    "region": "Metropolitana"
  },
  "auditoria": {
    "creadoPor": "Admin Usuario",
    "fechaCreacion": "2024-01-15T10:30:00Z",
    "ultimaActualizacion": "2024-02-20T15:45:00Z"
  },
  "exportadoEl": "2024-12-11T20:30:00Z",
  "exportadoPor": "admin"
}
```

---

## 🚀 Beneficios

1. **Mejor UX**: Todas las acciones en un solo lugar, organizado y accesible
2. **Eficiencia**: Acceso rápido a funciones comunes sin navegar por múltiples páginas
3. **Escalabilidad**: Fácil agregar nuevas acciones al menú
4. **Consistencia**: Patrón de diseño reutilizable en otros módulos
5. **Seguridad**: Validaciones y confirmaciones apropiadas
6. **Auditoría**: Exportación incluye metadata de trazabilidad

---

## 🔮 Próximas Mejoras Sugeridas

1. **Ver Transacciones**: Implementar navegación real cuando exista el módulo
2. **Exportar en múltiples formatos**: PDF, Excel, CSV
3. **Acciones masivas**: Selección múltiple de clientes
4. **Historial de acciones**: Log de todas las acciones realizadas
5. **Compartir cliente**: Enviar información por email
6. **Duplicar cliente**: Crear nuevo cliente basado en uno existente
7. **Notas rápidas**: Agregar notas/comentarios al cliente
8. **Favoritos**: Marcar clientes como favoritos

---

## 📝 Notas de Desarrollo

- **Compatibilidad**: Angular 18+, Material Icons
- **Dependencias**: Ninguna adicional requerida
- **Performance**: Optimizado con ChangeDetectorRef
- **Accesibilidad**: Títulos descriptivos en todos los botones
- **Mantenibilidad**: Código modular y bien documentado

---

**Fecha de Implementación**: 11 de Diciembre, 2024  
**Desarrollado por**: Antigravity AI Assistant  
**Versión**: 1.0.0
