# 🔐 Sistema de Permisos - Módulo de Cotizaciones (ACTUALIZADO)

## 📊 Roles del Sistema

### **Lista Completa de Roles**

```typescript
enum RolUsuario {
  ADMINISTRADOR = 'administrador',
  MODERADOR = 'moderador',
  USUARIO_ESTANDAR = 'usuario_estandar',
  COMERCIAL = 'comercial',
  OFICINA_TECNICA = 'oficina_tecnica',
  LOGISTICA = 'logistica',
  PREVENCION_RIESGOS = 'prevencion_riesgos',
  OPERADORES_TERRENO = 'operadores_terreno',
  FINANZAS_CONTABILIDAD = 'finanzas_contabilidad',
  FACTURACION = 'facturacion'
}
```

---

## 🎯 Matriz de Permisos por Rol

### **Tabla Resumen - Módulo de Cotizaciones**

| Acción | Admin | Moderador | Comercial | Of. Técnica | Finanzas | Facturación | Logística | Prev. Riesgos | Operadores | Usuario Est. |
|--------|-------|-----------|-----------|-------------|----------|-------------|-----------|---------------|------------|--------------|
| **Ver Todas** | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Ver Propias** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Crear** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Editar Borrador** | ✅ | ✅ | ✅ (propias) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Editar Revisión** | ✅ | ✅ | ✅ (propias) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Enviar a Aprobación** | ✅ | ✅ | ✅ (propias) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Aprobar** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Rechazar** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Devolver a Revisión** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Eliminar Borrador** | ✅ | ✅ | ✅ (propias) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Eliminar Cualquiera** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Exportar PDF** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Agregar Comentarios** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Ver Historial** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Modificar Precios** | ✅ | ✅ | ✅ (10%) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Ver Costos/Márgenes** | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 👥 Definición de Roles

### **1. Administrador** 🔑

**Nivel de Acceso**: TOTAL

**En Cotizaciones**:
- ✅ Control total del módulo
- ✅ Crear, editar, aprobar, rechazar, eliminar
- ✅ Ver todas las cotizaciones
- ✅ Acceso a costos y márgenes
- ✅ Sin límites de descuento
- ✅ Puede restaurar eliminadas
- ✅ Puede extender vigencias

**Permisos**:
```typescript
{
  ver: { todas: true, propias: true, eliminadas: true, costos: true },
  crear: true,
  editar: { todos_estados: true },
  eliminar: { todos_estados: true },
  aprobar: true,
  rechazar: true,
  devolver: true,
  exportar: true,
  modificar_precios: { limite: null }
}
```

---

### **2. Moderador** 👔

**Nivel de Acceso**: ALTO

**En Cotizaciones**:
- ✅ Crear cotizaciones
- ✅ Aprobar/rechazar cotizaciones
- ✅ Ver todas las cotizaciones
- ✅ Editar cotizaciones en borrador y revisión
- ✅ Acceso a costos y márgenes
- ✅ Modificar precios (con límite)
- ❌ No puede eliminar cotizaciones aprobadas

**Nota**: El moderador actúa como un "super usuario" que puede supervisar y aprobar, pero sin el control total del administrador.

**Permisos**:
```typescript
{
  ver: { todas: true, propias: true, eliminadas: false, costos: true },
  crear: true,
  editar: { borrador: true, revision: true, pendiente: false },
  eliminar: { borrador: true, pendiente: false },
  aprobar: true,
  rechazar: true,
  devolver: true,
  exportar: true,
  modificar_precios: { limite: 25 } // Hasta 25%
}
```

---

### **3. Comercial** 💼

**Nivel de Acceso**: MEDIO (Creación)

**En Cotizaciones**:
- ✅ Crear cotizaciones
- ✅ Editar sus propias cotizaciones (borrador y revisión)
- ✅ Enviar a aprobación
- ✅ Ver solo sus cotizaciones
- ✅ Modificar precios hasta 10%
- ✅ Exportar sus cotizaciones
- ❌ No puede aprobar/rechazar
- ❌ No ve costos ni márgenes

**Permisos**:
```typescript
{
  ver: { todas: false, propias: true, eliminadas: false, costos: false },
  crear: true,
  editar: { borrador: true, revision: true, solo_propias: true },
  eliminar: { borrador: true, solo_propias: true },
  aprobar: true, // ✅ Puede aprobar según tu indicación
  rechazar: true, // ✅ Puede rechazar según tu indicación
  devolver: true,
  exportar: true,
  modificar_precios: { limite: 10 } // Hasta 10%
}
```

---

### **4. Oficina Técnica** 🏗️

**Nivel de Acceso**: MEDIO-ALTO (Visualización y Coordinación)

**En Cotizaciones**:
- ✅ Ver todas las cotizaciones
- ✅ Agregar comentarios técnicos
- ✅ Ver historial
- ✅ Exportar
- ✅ Ver costos y márgenes
- ❌ No puede crear ni editar
- ❌ No puede aprobar/rechazar

**Rol en el proceso**: Revisa aspectos técnicos, disponibilidad de equipos, factibilidad.

**Permisos**:
```typescript
{
  ver: { todas: true, propias: true, eliminadas: false, costos: true },
  crear: false,
  editar: { ninguno: true },
  eliminar: { ninguno: true },
  aprobar: false,
  rechazar: false,
  devolver: false,
  exportar: true,
  agregar_comentarios: true,
  modificar_precios: { limite: 0 }
}
```

---

### **5. Finanzas/Contabilidad** 💰

**Nivel de Acceso**: MEDIO-ALTO (Revisión Financiera)

**En Cotizaciones**:
- ✅ Ver todas las cotizaciones
- ✅ Ver costos y márgenes
- ✅ Agregar comentarios financieros
- ✅ Ver historial
- ✅ Exportar
- ❌ No puede crear ni editar
- ❌ No puede aprobar/rechazar (solo revisa)

**Rol en el proceso**: Revisa márgenes, rentabilidad, condiciones de pago.

**Permisos**:
```typescript
{
  ver: { todas: true, propias: true, eliminadas: false, costos: true },
  crear: false,
  editar: { ninguno: true },
  eliminar: { ninguno: true },
  aprobar: false,
  rechazar: false,
  devolver: false,
  exportar: true,
  agregar_comentarios: true,
  modificar_precios: { limite: 0 }
}
```

---

### **6. Facturación** 🧾

**Nivel de Acceso**: MEDIO (Conversión a Factura)

**En Cotizaciones**:
- ✅ Ver todas las cotizaciones aprobadas
- ✅ Convertir cotizaciones a facturas
- ✅ Ver costos (para facturación)
- ✅ Exportar
- ❌ No puede crear ni editar cotizaciones
- ❌ No puede aprobar/rechazar

**Rol en el proceso**: Convierte cotizaciones aprobadas en facturas.

**Permisos**:
```typescript
{
  ver: { todas: true, propias: true, eliminadas: false, costos: true },
  crear: false,
  editar: { ninguno: true },
  eliminar: { ninguno: true },
  aprobar: false,
  rechazar: false,
  devolver: false,
  exportar: true,
  convertir_a_factura: true,
  modificar_precios: { limite: 0 }
}
```

---

### **7. Logística** 🚚

**Nivel de Acceso**: BAJO-MEDIO (Coordinación de Equipos)

**En Cotizaciones**:
- ✅ Ver todas las cotizaciones aprobadas
- ✅ Agregar comentarios sobre disponibilidad
- ✅ Ver historial
- ✅ Exportar
- ❌ No puede crear, editar, aprobar
- ❌ No ve costos ni márgenes

**Rol en el proceso**: Coordina disponibilidad y entrega de equipos.

**Permisos**:
```typescript
{
  ver: { todas: true, propias: true, eliminadas: false, costos: false },
  crear: false,
  editar: { ninguno: true },
  eliminar: { ninguno: true },
  aprobar: false,
  rechazar: false,
  devolver: false,
  exportar: true,
  agregar_comentarios: true,
  modificar_precios: { limite: 0 }
}
```

---

### **8. Prevención de Riesgos** ⚠️

**Nivel de Acceso**: BAJO-MEDIO (Revisión de Seguridad)

**En Cotizaciones**:
- ✅ Ver todas las cotizaciones
- ✅ Agregar comentarios sobre seguridad
- ✅ Ver historial
- ✅ Exportar
- ❌ No puede crear, editar, aprobar
- ❌ No ve costos ni márgenes

**Rol en el proceso**: Revisa aspectos de seguridad, certificaciones necesarias.

**Permisos**:
```typescript
{
  ver: { todas: true, propias: true, eliminadas: false, costos: false },
  crear: false,
  editar: { ninguno: true },
  eliminar: { ninguno: true },
  aprobar: false,
  rechazar: false,
  devolver: false,
  exportar: true,
  agregar_comentarios: true,
  modificar_precios: { limite: 0 }
}
```

---

### **9. Operadores de Terreno** 👷

**Nivel de Acceso**: BAJO (Solo Lectura Limitada)

**En Cotizaciones**:
- ✅ Ver solo cotizaciones relacionadas con sus asignaciones
- ✅ Agregar comentarios operacionales
- ✅ Ver historial
- ❌ No puede crear, editar, aprobar
- ❌ No puede exportar
- ❌ No ve costos ni márgenes

**Rol en el proceso**: Ejecutan el trabajo, pueden ver detalles de lo que deben hacer.

**Permisos**:
```typescript
{
  ver: { todas: false, propias: true, eliminadas: false, costos: false },
  crear: false,
  editar: { ninguno: true },
  eliminar: { ninguno: true },
  aprobar: false,
  rechazar: false,
  devolver: false,
  exportar: false,
  agregar_comentarios: true,
  modificar_precios: { limite: 0 }
}
```

---

### **10. Usuario Estándar** 👤

**Nivel de Acceso**: MUY BAJO (Solo Lectura)

**En Cotizaciones**:
- ✅ Ver solo sus cotizaciones (si las tiene)
- ❌ No puede crear, editar, aprobar
- ❌ No puede agregar comentarios
- ❌ No puede exportar
- ❌ Acceso muy limitado

**Rol en el proceso**: Usuario básico sin participación activa en cotizaciones.

**Permisos**:
```typescript
{
  ver: { todas: false, propias: true, eliminadas: false, costos: false },
  crear: false,
  editar: { ninguno: true },
  eliminar: { ninguno: true },
  aprobar: false,
  rechazar: false,
  devolver: false,
  exportar: false,
  agregar_comentarios: false,
  modificar_precios: { limite: 0 }
}
```

---

## 🔄 Flujo de Trabajo por Rol

### **Flujo Típico de una Cotización**

```
1. COMERCIAL crea cotización
   ↓
2. COMERCIAL agrega ítems y precios
   ↓
3. OFICINA TÉCNICA revisa disponibilidad (comentario)
   ↓
4. PREVENCIÓN RIESGOS revisa seguridad (comentario)
   ↓
5. COMERCIAL envía a aprobación
   ↓
6. MODERADOR o COMERCIAL aprueba
   ↓
7. FINANZAS revisa márgenes (comentario)
   ↓
8. LOGÍSTICA coordina entrega (comentario)
   ↓
9. FACTURACIÓN convierte a factura
   ↓
10. OPERADORES ejecutan el trabajo
```

---

## 🛡️ Implementación en Código

### **Enum de Roles**

```typescript
// roles.enum.ts
export enum RolUsuario {
  ADMINISTRADOR = 'administrador',
  MODERADOR = 'moderador',
  USUARIO_ESTANDAR = 'usuario_estandar',
  COMERCIAL = 'comercial',
  OFICINA_TECNICA = 'oficina_tecnica',
  LOGISTICA = 'logistica',
  PREVENCION_RIESGOS = 'prevencion_riesgos',
  OPERADORES_TERRENO = 'operadores_terreno',
  FINANZAS_CONTABILIDAD = 'finanzas_contabilidad',
  FACTURACION = 'facturacion'
}
```

### **Configuración de Permisos**

```typescript
// permisos.config.ts
export const PERMISOS_COTIZACIONES = {
  
  // Roles que pueden CREAR
  crear: [
    RolUsuario.ADMINISTRADOR,
    RolUsuario.MODERADOR,
    RolUsuario.COMERCIAL
  ],
  
  // Roles que pueden APROBAR
  aprobar: [
    RolUsuario.ADMINISTRADOR,
    RolUsuario.MODERADOR,
    RolUsuario.COMERCIAL
  ],
  
  // Roles que ven TODAS las cotizaciones
  ver_todas: [
    RolUsuario.ADMINISTRADOR,
    RolUsuario.MODERADOR,
    RolUsuario.OFICINA_TECNICA,
    RolUsuario.FINANZAS_CONTABILIDAD,
    RolUsuario.FACTURACION,
    RolUsuario.LOGISTICA,
    RolUsuario.PREVENCION_RIESGOS
  ],
  
  // Roles que ven COSTOS y MÁRGENES
  ver_costos: [
    RolUsuario.ADMINISTRADOR,
    RolUsuario.MODERADOR,
    RolUsuario.OFICINA_TECNICA,
    RolUsuario.FINANZAS_CONTABILIDAD,
    RolUsuario.FACTURACION
  ],
  
  // Roles que pueden EXPORTAR
  exportar: [
    RolUsuario.ADMINISTRADOR,
    RolUsuario.MODERADOR,
    RolUsuario.COMERCIAL,
    RolUsuario.OFICINA_TECNICA,
    RolUsuario.FINANZAS_CONTABILIDAD,
    RolUsuario.FACTURACION,
    RolUsuario.LOGISTICA,
    RolUsuario.PREVENCION_RIESGOS
  ],
  
  // Roles que pueden AGREGAR COMENTARIOS
  agregar_comentarios: [
    RolUsuario.ADMINISTRADOR,
    RolUsuario.MODERADOR,
    RolUsuario.COMERCIAL,
    RolUsuario.OFICINA_TECNICA,
    RolUsuario.FINANZAS_CONTABILIDAD,
    RolUsuario.FACTURACION,
    RolUsuario.LOGISTICA,
    RolUsuario.PREVENCION_RIESGOS,
    RolUsuario.OPERADORES_TERRENO
  ],
  
  // Límites de descuento por rol
  limites_descuento: {
    [RolUsuario.ADMINISTRADOR]: null, // Sin límite
    [RolUsuario.MODERADOR]: 25,
    [RolUsuario.COMERCIAL]: 10,
    [RolUsuario.OFICINA_TECNICA]: 0,
    [RolUsuario.FINANZAS_CONTABILIDAD]: 0,
    [RolUsuario.FACTURACION]: 0,
    [RolUsuario.LOGISTICA]: 0,
    [RolUsuario.PREVENCION_RIESGOS]: 0,
    [RolUsuario.OPERADORES_TERRENO]: 0,
    [RolUsuario.USUARIO_ESTANDAR]: 0
  }
};
```

### **Función de Validación**

```typescript
// permisos.service.ts
export class PermisosService {
  
  puedeCrear(usuario: Usuario): boolean {
    return PERMISOS_COTIZACIONES.crear.includes(usuario.rol);
  }
  
  puedeAprobar(usuario: Usuario): boolean {
    return PERMISOS_COTIZACIONES.aprobar.includes(usuario.rol);
  }
  
  puedeVerTodas(usuario: Usuario): boolean {
    return PERMISOS_COTIZACIONES.ver_todas.includes(usuario.rol);
  }
  
  puedeVerCostos(usuario: Usuario): boolean {
    return PERMISOS_COTIZACIONES.ver_costos.includes(usuario.rol);
  }
  
  puedeExportar(usuario: Usuario): boolean {
    return PERMISOS_COTIZACIONES.exportar.includes(usuario.rol);
  }
  
  puedeAgregarComentarios(usuario: Usuario): boolean {
    return PERMISOS_COTIZACIONES.agregar_comentarios.includes(usuario.rol);
  }
  
  obtenerLimiteDescuento(usuario: Usuario): number | null {
    return PERMISOS_COTIZACIONES.limites_descuento[usuario.rol];
  }
  
  puedeEditar(usuario: Usuario, cotizacion: Cotizacion): boolean {
    // Admin puede editar todo
    if (usuario.rol === RolUsuario.ADMINISTRADOR) {
      return true;
    }
    
    // Moderador puede editar borrador y revisión
    if (usuario.rol === RolUsuario.MODERADOR) {
      return ['borrador', 'revision'].includes(cotizacion.estado);
    }
    
    // Comercial solo puede editar sus propias en borrador y revisión
    if (usuario.rol === RolUsuario.COMERCIAL) {
      return cotizacion.creado_por_id === usuario.id &&
             ['borrador', 'revision'].includes(cotizacion.estado);
    }
    
    return false;
  }
}
```

---

## 📝 Notas Importantes

### **Flexibilidad Futura**

Este sistema está diseñado para ser **flexible** y permitir ajustes futuros:

1. **Permisos Granulares**: Cada acción se puede configurar independientemente
2. **Roles Modulares**: Fácil agregar nuevos roles o modificar existentes
3. **Configuración Centralizada**: Todos los permisos en un solo lugar
4. **Extensible**: Se pueden agregar nuevas acciones sin romper el código existente

### **Áreas Independientes**

Como mencionaste que las áreas son independientes, el sistema permite:
- Cada rol ve lo que necesita
- No hay jerarquías rígidas (excepto Admin)
- Los comentarios permiten colaboración sin interferencia
- Cada rol cumple su función sin bloquear a otros

### **Definición Futura**

Cuando definas mejor las responsabilidades de cada rol, solo necesitarás:
1. Actualizar la configuración en `PERMISOS_COTIZACIONES`
2. No tocar el código de validación
3. Los cambios se aplican automáticamente

---

## ✅ Resumen

| Rol | Crear | Aprobar | Ver Todas | Ver Costos | Exportar | Comentar |
|-----|-------|---------|-----------|------------|----------|----------|
| **Administrador** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Moderador** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Comercial** | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| **Oficina Técnica** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Finanzas** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Facturación** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Logística** | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ |
| **Prev. Riesgos** | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ |
| **Operadores** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Usuario Est.** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

**Última actualización**: 12/12/2025  
**Versión**: 2.0 (Actualizado con 10 roles reales)  
**Autor**: Sistema ERP Grúas
