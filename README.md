# Cotizaciones Grúas - Sistema de Gestión Empresarial

Este proyecto es una plataforma integral para la gestión de alquiler de grúas, cotizaciones (CPQ), logística de flota y relaciones con clientes. Diseñado para optimizar el flujo de trabajo operativo y comercial.

## 🚀 Descripción del Proyecto

El sistema resuelve la complejidad de coordinar la disponibilidad de equipos pesados (grúas) con las solicitudes comerciales. Permite:
- **Gestión de Flota**: Control de inventario, mantenimiento y disponibilidad en tiempo real.
- **Cotizador Inteligente (CPQ)**: Creación de presupuestos dinámicos basados en configuraciones técnicas y precios actualizados.
- **Gestión Comercial (CRM)**: Seguimiento de clientes, cuentas y oportunidades (Pipeline).
- **Logística**: Planificación de despachos y movimientos de maquinaria.
- **Administración**: Gestión de usuarios, roles y configuraciones del sistema.

## 🛠 Stack Tecnológico

### Backend
- **Framework**: [NestJS](https://nestjs.com/) (Node.js)
- **Base de Datos**: MySQL / PostgreSQL (vía TypeORM)
- **Seguridad**: JWT, Passport, Helmet, Throttler (Rate Limiting)
- **Arquitectura**: Modular / Domain-Driven Design (DDD)

### Frontend
- **Framework**: [Angular](https://angular.io/)
- **Gestión de Estado & UI**: RxJS, Angular Material
- **Visualización**: Leaflet (Mapas), Chart.js (Gráficos), FullCalendar

## 🏁 Guía de Inicio Rápido

Sigue estos pasos para ejecutar el proyecto en tu entorno local.

### Prerrequisitos
- Node.js (v18 o superior)
- npm (v9 o superior)
- MySQL/PostgreSQL (corriendo localmente o en contenedor)

### Instalación y Ejecución

#### 1. Configurar el Backend
```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno (crear archivo .env basado en ejemplo)
cp .env.example .env

# Iniciar servidor de desarrollo
npm run start:dev
```
El servidor backend iniciará generalmente en `http://localhost:3000`.

#### 2. Configurar el Frontend
```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start
```
La aplicación frontend estará disponible en `http://localhost:4200`.

## 📂 Estructura del Proyecto

El proyecto está organizado en un monorepo lógico con `backend` y `frontend`.

```
/
├── backend/
│   ├── src/
│   │   ├── app.module.ts       # Módulo raíz
│   │   ├── config/             # Configuraciones globales
│   │   ├── domains/            # Módulos principales (DDD: Auth, Users, etc.)
│   │   ├── modules/            # Módulos funcionales (Equipos, Cotizaciones, etc.)
│   │   └── shared/             # Utilidades compartidas
│   └── ...
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── domains/        # Vistas y lógica por dominio (Feature-sliced)
│   │   │   ├── shared/         # Componentes UI reutilizables
│   │   │   └── app.routes.ts   # Definición de rutas
│   └── ...
└── docs/                       # Documentación adicional
```

## 💡 Ejemplos de Uso

### Autenticación
El sistema utiliza JWT. Para acceder a rutas protegidas, el frontend debe enviar el token en el header `Authorization`.

**Login (Frontend):**
```typescript
this.authService.login(credentials).subscribe({
  next: (response) => {
    // Token guardado automáticamente
    this.router.navigate(['/home']);
  }
});
```

### Consultar Disponibilidad de Equipos
**Endpoint (Backend):** `GET /api/equipos/disponibilidad`
```json
{
  "startDate": "2025-01-01",
  "endDate": "2025-01-15",
  "categoryId": "GRUA-50T"
}
```

---
*Generado por Asistente de IA - 2025*
