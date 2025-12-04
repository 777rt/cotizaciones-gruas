# Fix: Gestión de Clientes (Eliminar vs Desactivar)

## Resumen de la Solución

Se ha separado la funcionalidad de "Eliminar" y "Desactivar" para dar mayor control al usuario y evitar confusiones.

1. **Desactivar (Soft Delete)**: Cambia el estado del cliente a "Inactivo". El cliente sigue existiendo pero no está operativo.
2. **Eliminar (Hard Delete)**: Borra permanentemente el registro de la base de datos.

## Cambios Implementados

### 1. Backend

**Controlador (`clients.controller.ts`)**:
- `PATCH /clients/:id/status`: Endpoint para cambiar estado (Desactivar/Activar).
- `DELETE /clients/:id`: Endpoint para eliminación física (Hard Delete).

**Servicio (`clients.service.ts`)**:
- Se agregó el método `remove(id)` para la eliminación física.
- Se mantiene `changeStatus(id, estado)` para la desactivación.

**Entidad (`client.entity.ts`)**:
- Se usa `@RelationId` para permitir la actualización correcta de la columna `actualizado_por` durante el cambio de estado.

### 2. Frontend

**Componente (`client-list.component.ts`)**:
- Se agregaron botones diferenciados en la tabla:
  - ⚠️ **Desactivar**: Aparece si el cliente está activo.
  - ✅ **Activar**: Aparece si el cliente está inactivo.
  - 🗑️ **Eliminar**: Botón rojo para borrar permanentemente.

**Servicio (`clients.service.ts`)**:
- Se agregó `updateStatus(id, estado)` para consumir el endpoint PATCH.

## Verificación

1. **Reiniciar Backend**: Ejecutar `npm run start:dev`.
2. **Probar Desactivar**: Click en ⚠️. El estado debe cambiar a "Inactivo" y el botón cambiar a ✅.
3. **Probar Eliminar**: Click en 🗑️. El cliente debe desaparecer de la lista.
