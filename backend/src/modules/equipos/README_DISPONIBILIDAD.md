# Funcionalidad 3.2 - Disponibilidad y Ubicación de Equipos

## Descripción General

Esta funcionalidad implementa un sistema completo de gestión de disponibilidad y ubicación de equipos, con:
- **Mapa interactivo** mostrando ubicaciones en tiempo real
- **Timeline visual** de eventos próximos
- **Wizard guiado** para reasignar equipos entre obras

## Nuevas Tablas y Relaciones

### 1. `equipos_ubicaciones`
Almacena el historial de ubicaciones de cada equipo.

**Campos principales:**
- `equipo_id` (FK → equipos.id)
- `tipo_ubicacion` (ENUM: 'PATIO', 'OBRA')
- `obra_id` (nullable)
- `lat`, `lng` (coordenadas geográficas)
- `fecha_inicio`, `fecha_fin` (rango de fechas)

**Regla de negocio:** Solo una ubicación activa por equipo (`fecha_fin IS NULL`)

### 2. `equipos_eventos`
Registra eventos para el timeline.

**Tipos de eventos:**
- `TRASLADO` - Movimiento entre ubicaciones
- `INICIO_OBRA` - Inicio de trabajo en obra
- `FIN_OBRA` - Finalización de trabajo
- `RESERVA` - Reserva programada

**Campos principales:**
- `equipo_id` (FK → equipos.id)
- `tipo_evento` (ENUM)
- `fecha` (fecha del evento)
- `datos` (JSON con información adicional)

### 3. `movimiento_equipos`
Gestiona movimientos de equipos.

**Estados:**
- `PENDIENTE` - Movimiento creado, no iniciado
- `EN_CURSO` - En proceso de traslado
- `COMPLETADO` - Movimiento finalizado

**Campos principales:**
- `equipo_id` (FK → equipos.id)
- `obra_origen_id`, `obra_destino_id`
- `fecha_salida`, `fecha_llegada_estimada`
- `estado` (ENUM)

### 4. `equipos_reservas`
Gestiona reservas de equipos para obras.

**Estados:**
- `PROGRAMADA` - Reserva futura
- `ACTIVA` - Reserva en curso
- `CANCELADA` - Reserva cancelada

**Campos principales:**
- `equipo_id` (FK → equipos.id)
- `obra_id`
- `fecha_inicio`, `fecha_fin`
- `estado` (ENUM)

## Endpoints REST Añadidos

### Ubicaciones
```
GET    /api/v1/equipos/:id/ubicacion          - Obtener ubicación activa
GET    /api/v1/equipos/:id/ubicaciones        - Historial de ubicaciones
GET    /api/v1/equipos/ubicaciones/activas    - Todas las ubicaciones activas
POST   /api/v1/equipos/:id/ubicacion          - Crear nueva ubicación
PATCH  /api/v1/equipos/:id/ubicacion/cerrar   - Cerrar ubicación activa
```

### Eventos
```
GET    /api/v1/equipos/:id/eventos            - Eventos del equipo (con filtros)
GET    /api/v1/equipos/eventos/proximos       - Próximos eventos (timeline)
```

### Movimientos (Wizard)
```
GET    /api/v1/equipos/:id/movimientos                    - Listar movimientos
POST   /api/v1/equipos/:id/movimientos                    - Crear movimiento (wizard)
PATCH  /api/v1/equipos/movimientos/:movimientoId/estado   - Actualizar estado
```

### Reservas
```
GET    /api/v1/equipos/:id/reservas           - Listar reservas
POST   /api/v1/equipos/:id/reservas           - Crear reserva
```

## Lógica Transaccional del Wizard

El endpoint `POST /equipos/:id/movimientos` ejecuta las siguientes operaciones en una **transacción atómica**:

1. **Validar disponibilidad** - Verificar que no haya conflictos de reservas
2. **Crear movimiento** - Estado inicial: `PENDIENTE`
3. **Crear reserva** - En la obra destino, estado: `PROGRAMADA`
4. **Crear eventos** - Dos eventos:
   - Evento `TRASLADO` en `fecha_salida`
   - Evento `INICIO_OBRA` en `fecha_llegada_estimada`

Si alguna operación falla, se hace **rollback** completo.

### Actualización de Estado a COMPLETADO

Cuando un movimiento pasa a `COMPLETADO`:

1. **Cerrar ubicación anterior** - `fecha_fin = NOW()`
2. **Crear nueva ubicación** - Tipo `OBRA`, en obra destino
3. **Activar reserva** - Cambiar estado a `ACTIVA`

Todo en una transacción.

## Migraciones

### Ejecutar migraciones

```bash
# Desde la raíz del proyecto
cd database
mysql -u root -p cotizaciones_gruas < 08_create_equipos_disponibilidad_tables.sql
```

### Verificar tablas creadas

```sql
SHOW TABLES LIKE 'equipos_%';
SHOW TABLES LIKE 'movimiento_%';
```

## DTOs y Validación

### CreateMovimientoDto
```typescript
{
  obraOrigenId?: number;      // Opcional (puede venir de PATIO)
  obraDestinoId: number;      // Requerido
  fechaSalida: string;        // ISO 8601
  fechaLlegadaEstimada: string; // ISO 8601
}
```

**Validaciones:**
- `fechaLlegadaEstimada` debe ser posterior a `fechaSalida`
- No debe haber reservas activas en ese rango

### CreateReservaDto
```typescript
{
  obraId: number;
  fechaInicio: string;
  fechaFin: string;
}
```

**Validaciones:**
- `fechaFin` debe ser posterior a `fechaInicio`
- No debe haber conflictos con otras reservas activas

### CreateUbicacionDto
```typescript
{
  tipoUbicacion: 'PATIO' | 'OBRA';
  obraId?: number;
  lat: number;    // Latitud (-90 a 90)
  lng: number;    // Longitud (-180 a 180)
  fechaInicio: string;
}
```

## Testing Local

### 1. Aplicar migraciones
```bash
cd database
mysql -u root -p cotizaciones_gruas < 08_create_equipos_disponibilidad_tables.sql
```

### 2. Iniciar backend
```bash
cd backend
npm start
```

### 3. Probar endpoints con curl

**Obtener ubicaciones activas:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/v1/equipos/ubicaciones/activas
```

**Crear movimiento (wizard):**
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "obraDestinoId": 1,
    "fechaSalida": "2025-12-15T08:00:00Z",
    "fechaLlegadaEstimada": "2025-12-15T14:00:00Z"
  }' \
  http://localhost:3000/api/v1/equipos/1/movimientos
```

**Obtener eventos próximos:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/v1/equipos/eventos/proximos?limite=20
```

## Configuración Frontend (Próxima Fase)

### Librerías necesarias

Para el mapa:
```bash
npm install leaflet @types/leaflet
```

Para el timeline:
```bash
npm install vis-timeline vis-data
```

### API Keys

Si se usa **Mapbox** o **Google Maps**, configurar en `environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api/v1',
  mapboxToken: 'YOUR_MAPBOX_TOKEN',  // Opcional
  googleMapsKey: 'YOUR_GOOGLE_KEY'   // Opcional
};
```

Para **Leaflet** (OpenStreetMap), no se requiere API key.

## Notas Importantes

1. **No se modifica la tabla `equipos`** - Todas las nuevas funcionalidades usan tablas relacionadas
2. **Cascada en FKs** - `ON DELETE CASCADE` asegura integridad referencial
3. **Índices optimizados** - Para queries de rango de fechas y filtros por equipo
4. **Transacciones** - Operaciones críticas usan transacciones para consistencia
5. **Coordenadas por defecto** - Santiago, Chile (-33.4489, -70.6693) si no se especifica

## Próximos Pasos (Frontend)

1. Instalar librerías de mapa y timeline
2. Crear componentes Angular
3. Implementar wizard con Material Stepper
4. Integrar WebSocket para actualizaciones en tiempo real (opcional)

## Soporte

Para dudas o problemas, revisar:
- Logs del backend en consola
- Errores de validación en responses HTTP
- Estado de migraciones en la base de datos
