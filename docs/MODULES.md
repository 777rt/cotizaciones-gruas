# Documentación de Módulos del Sistema

Este documento detalla la arquitectura y responsabilidad de los módulos principales del sistema **Cotizaciones Grúas**.

## 1. Módulo de Autenticación (Auth)
**Ubicación**: `backend/src/domains/auth`, `frontend/src/app/domains/auth`

### Propósito
Gestionar la identidad de los usuarios y controlar el acceso a los recursos del sistema mediante roles y permisos.

### Lógica de Negocio
- **Login**: Validación de credenciales (Email/Password). Generación de tokens JWT (Access Token & Refresh Token).
- **Registro**: Creación de nuevos usuarios (generalmente restringido a Admins).
- **Guards**: Interceptores en Backend y Frontend para verificar la validez del token y los roles del usuario (ej. `Administrador`, `Comercial`).

### Dependencias
- `@nestjs/jwt`, `@nestjs/passport`, `bcryptjs`.

---

## 2. Módulo de Cotizaciones (CPQ)
**Ubicación**: `backend/src/cotizaciones`, `frontend/src/app/domains/cotizaciones`

### Propósito
El núcleo del negocio. Permite generar, gestionar y enviar propuestas comerciales para el alquiler de equipos.

### Lógica de Negocio
- **Creación**: Selección de cliente, fechas y equipos.
- **Cálculo (CPQ)**: El sistema calcula precios basándose en tarifas base, duración del alquiler, costos de operador y logística.
- **Estados**: Flujo de vida (`Borrador` -> `Enviada` -> `Aprobada` / `Rechazada` -> `Contrato`).
- **Pipeline**: Visualización tipo Kanban de las cotizaciones en curso.

### Interfaz Clave
- `CotizacionService.create(dto)`: Inicia una nueva cotización.
- `CotizacionService.calculateTotal(items)`: Motor de precios.

---

## 3. Módulo de Equipos (Fleet Management)
**Ubicación**: `backend/src/modules/equipos`, `frontend/src/app/domains/equipos`

### Propósito
Inventario digital completa de la flota de grúas y maquinaria.

### Lógica de Negocio
- **Ficha Técnica**: Almacena especificaciones (capacidad, marca, modelo).
- **Disponibilidad**: Sistema de calendario que cruza reservas (cotizaciones aprobadas) con el inventario total. Evita el "double-booking".
- **Estado Operativo**: Controla si un equipo está `Disponible`, `En Mantenimiento` o `Alquilado`.

---

## 4. Módulo de Mantenimiento
**Ubicación**: `backend/src/modules/maintenance`

### Propósito
Asegurar la operatividad de la flota mediante la gestión de mantenimientos preventivos y correctivos.

### Lógica de Negocio
- **Órdenes de Trabajo**: Tickets para mecánicos.
- **Historial**: Registro de todas las intervenciones por equipo.
- **Alertas**: Notificaciones automáticas basadas en horómetros o tiempo (ej. "Mantenimiento de 500 horas").

### Interfaz Clave
- `MaintenanceService.createTicket(data)`: Reportar una avería.
- `MaintenanceService.schedulePreventive(equipmentId, date)`: Agendar revisión.

---

## 5. Módulo de Clientes (Customers/CRM)
**Ubicación**: `backend/src/modules/clients` (o `customers`), `frontend/src/app/domains/customers`

### Propósito
Base de datos de clientes y contactos para soporte comercial.

### Lógica de Negocio
- **Gestión de Cuentas**: Información legal y fiscal de empresas.
- **Contactos**: Personas físicas asociadas a las cuentas.
- **Scoring**: (Opcional) Clasificación de clientes según volumen de alquiler.

---
