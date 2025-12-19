# Sidebar Comercial - Estructura y Funcionalidades

## 📋 Resumen General

El **Sidebar Comercial** ha sido diseñado específicamente para el área de ventas, proporcionando acceso rápido a todas las herramientas necesarias para gestionar el ciclo completo de ventas de grúas.

## 🎨 Diseño y Características

### Características Visuales
- ✨ **Diseño Premium**: Gradientes modernos, sombras suaves y animaciones fluidas
- 📱 **Responsive**: Adaptado para móvil (overlay) y desktop (fijo)
- 🎯 **Badges Dinámicos**: Indicadores de notificaciones y tareas pendientes
- 💫 **Animaciones**: Transiciones suaves y efectos hover interactivos
- 🟢 **Estado Online**: Indicador de presencia del usuario

### Estructura del Menú

## 📊 Secciones del Sidebar

### 1️⃣ **Panel de Control** (Dashboard Personal)
- **Icono**: `dashboard`
- **Ruta**: `/comercial/dashboard`
- **Descripción**: Central de Inteligencia del vendedor
- **Funcionalidad**: 
  - KPIs de actividad (llamadas, visitas)
  - KPIs de resultado (ventas, Win Rate)
  - Seguimiento de cuota mensual
  - Priorización de Leads calientes

---

### 2️⃣ **Gestión de Ventas**

#### Pipeline de Oportunidades
- **Icono**: `view_kanban`
- **Ruta**: `/comercial/pipeline`
- **Badge**: Número de oportunidades activas
- **Descripción**: Embudo de ventas visual
- **Funcionalidad**:
  - Vista Kanban del recorrido de clientes
  - Etapas: Calificación → Diagnóstico → Propuesta → Negociación → Cierre
  - Drag & drop de proyectos entre fases
  - Valor proyectado de cartera en tiempo real

#### Cotizador CPQ
- **Icono**: `calculate`
- **Ruta**: `/comercial/cotizador`
- **Descripción**: Configurador de grúas
- **Funcionalidad**:
  - Ingreso de parámetros técnicos (HSC, radio, carga)
  - Filtrado automático de grúas aptas
  - Reglas de precios dinámicos
  - Gestión de versiones de propuestas

#### Mis Cotizaciones
- **Icono**: `request_quote`
- **Ruta**: `/comercial/cotizaciones`
- **Badge**: Cotizaciones pendientes
- **Descripción**: Historial de propuestas
- **Funcionalidad**:
  - Listado de todas las cotizaciones
  - Filtros por estado, cliente, fecha
  - Acceso rápido a edición y duplicación

---

### 3️⃣ **Operaciones**

#### Inventario y Disponibilidad
- **Icono**: `inventory_2`
- **Ruta**: `/comercial/inventario`
- **Descripción**: Vista en tiempo real de la flota
- **Funcionalidad**:
  - Estado actual: Disponible, Alquilado, Mantenimiento, Tránsito
  - Sincronización con ERP
  - Disponibilidad futura (cuándo se libera)
  - Prevención de doble reserva

#### Logística y Seguimiento
- **Icono**: `local_shipping`
- **Ruta**: `/comercial/logistica`
- **Badge**: Equipos en tránsito/obra
- **Descripción**: Control de equipos en obra
- **Funcionalidad**:
  - GPS en tiempo real
  - Fechas de montaje programadas
  - Evidencia digital (fotos, firmas)
  - Notificaciones proactivas al cliente

---

### 4️⃣ **CRM y Clientes**

#### Clientes y Cuentas
- **Icono**: `business`
- **Ruta**: `/comercial/clientes`
- **Descripción**: CRM B2B
- **Funcionalidad**:
  - Base de datos de constructoras
  - Historial completo de interacciones
  - Preferencias técnicas por cliente
  - Registro de proyectos pasados
  - Venta consultiva

#### Contactos
- **Icono**: `contacts`
- **Ruta**: `/comercial/contactos`
- **Descripción**: Directorio de contactos clave
- **Funcionalidad**:
  - Gestión de contactos por empresa
  - Roles y responsabilidades
  - Historial de comunicaciones

---

### 5️⃣ **Recursos y Comisiones**

#### Mis Comisiones
- **Icono**: `payments`
- **Ruta**: `/comercial/comisiones`
- **Descripción**: Logros y transparencia financiera
- **Funcionalidad**:
  - Cálculo automático de comisiones
  - Contratos firmados y cobrados
  - Proyección de ingresos del mes
  - Motivación y transparencia

#### Biblioteca Técnica
- **Icono**: `library_books`
- **Ruta**: `/comercial/biblioteca`
- **Descripción**: Recursos y documentos técnicos
- **Funcionalidad**:
  - Fichas técnicas de fabricantes (Liebherr, Potain)
  - Catálogos de accesorios
  - Plantillas legales de contratos
  - Envío rápido durante llamadas

---

## 👤 Footer del Sidebar

### Tarjeta de Usuario
- **Avatar**: Iniciales del usuario con gradiente azul
- **Indicador de Estado**: Punto verde animado (online)
- **Información**: Nombre completo y rol
- **Menú**: Acceso a opciones de perfil

### Acciones Rápidas
1. **Notificaciones**: 
   - Icono con punto rojo animado
   - Acceso rápido a alertas
   
2. **Configuración**: 
   - Ajustes personales
   - Preferencias del sistema
   
3. **Cerrar Sesión**: 
   - Botón destacado en rojo
   - Logout seguro

---

## 🎯 Colores de Badges

- **Azul (Primary)**: Oportunidades en pipeline
- **Verde (Success)**: Cotizaciones aprobadas/activas
- **Amarillo (Warning)**: Equipos en tránsito, pendientes
- **Rojo (Danger)**: Alertas, vencimientos

---

## 📱 Comportamiento Responsive

### Desktop (≥ 1024px)
- Sidebar fijo y siempre visible
- Ancho: 300px
- Sin overlay

### Tablet/Mobile (< 1024px)
- Sidebar oculto por defecto
- Se abre con botón hamburguesa
- Overlay oscuro de fondo
- Botón de cierre visible
- Se cierra al navegar

---

## 🚀 Próximos Pasos

1. **Crear las vistas correspondientes** para cada ruta del sidebar
2. **Implementar el layout principal** que incluya el sidebar
3. **Desarrollar el Dashboard Personal** como primera vista
4. **Configurar las rutas** en el router de Angular

---

## 💡 Ventajas del Diseño

✅ **Navegación Intuitiva**: Agrupación lógica por funcionalidad
✅ **Feedback Visual**: Badges y estados claros
✅ **Acceso Rápido**: Todo a un clic de distancia
✅ **Contexto Claro**: Descripciones en cada opción
✅ **Profesional**: Diseño premium que inspira confianza
✅ **Escalable**: Fácil agregar nuevas opciones

---

**Archivo creado**: `sidebar-comercial.component.ts|html|css`
**Ubicación**: `frontend/src/app/features/cotizaciones/components/sidebar-comercial/`
