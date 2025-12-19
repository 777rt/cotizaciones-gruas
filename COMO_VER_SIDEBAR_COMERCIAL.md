# 🎯 Cómo Ver el Sidebar Comercial

## ✅ Rutas Configuradas

El área comercial ya está configurada y lista para usar. Aquí están las rutas disponibles:

### Ruta Principal:
```
http://localhost:4200/comercial
```

Esta ruta redirige automáticamente a:
```
http://localhost:4200/comercial/dashboard
```

---

## 📋 Todas las Rutas Disponibles:

1. **Panel de Control**: `/comercial/dashboard`
2. **Pipeline de Oportunidades**: `/comercial/pipeline`
3. **Cotizador CPQ**: `/comercial/cotizador`
4. **Mis Cotizaciones**: `/comercial/cotizaciones`
5. **Inventario y Disponibilidad**: `/comercial/inventario`
6. **Logística y Seguimiento**: `/comercial/logistica`
7. **Clientes y Cuentas**: `/comercial/clientes`
8. **Contactos**: `/comercial/contactos`
9. **Mis Comisiones**: `/comercial/comisiones`
10. **Biblioteca Técnica**: `/comercial/biblioteca`

---

## 🔐 Permisos Requeridos

Para acceder al área comercial, el usuario debe tener uno de estos roles:
- `administrador`
- `comercial`
- `gerente_comercial`

---

## 🎨 Qué Verás:

### Sidebar (Izquierda):
- ✅ Título: "Área Comercial"
- ✅ Icono de grúa (precision_manufacturing)
- ✅ 10 opciones de menú organizadas con dividers
- ✅ Footer con información del usuario
- ✅ Botón de logout

### Contenido Principal (Derecha):
- ✅ Header con breadcrumb y notificaciones
- ✅ Dashboard con 4 KPIs de prueba:
  - Pipeline Activo: $45,000,000
  - Ventas Cerradas: $12,500,000
  - Tasa de Cierre: 32.5%
  - Cotizaciones: 24
- ✅ Mensaje informativo

---

## 📱 Responsive:

### Desktop (≥ 1024px):
- Sidebar fijo y siempre visible
- Contenido con margen izquierdo

### Móvil (< 1024px):
- Sidebar oculto por defecto
- Botón hamburguesa en el header
- Overlay oscuro cuando se abre
- Se cierra al hacer clic fuera

---

## 🚀 Cómo Probar:

1. **Asegúrate de estar logueado** con un usuario que tenga rol `administrador` o `comercial`

2. **Navega a la ruta**:
   - En el navegador, ve a: `http://localhost:4200/comercial`
   - O haz clic en cualquier link que apunte a `/comercial/dashboard`

3. **Verifica el sidebar**:
   - Debería aparecer a la izquierda
   - Prueba hacer clic en las diferentes opciones del menú
   - Todas redirigen al mismo dashboard de prueba por ahora

4. **Prueba responsive**:
   - Reduce el tamaño de la ventana
   - El sidebar debería ocultarse
   - Aparece el botón hamburguesa (☰)
   - Haz clic para abrir/cerrar el sidebar

---

## 🔧 Próximos Pasos:

Una vez que confirmes que el sidebar funciona correctamente, podemos:

1. **Desarrollar el Dashboard Comercial real** con datos del backend
2. **Crear las vistas específicas** para cada opción del menú:
   - Pipeline (vista Kanban)
   - Cotizador CPQ
   - Inventario en tiempo real
   - etc.

---

## ⚠️ Notas Importantes:

- **Todas las rutas hijas** actualmente muestran el mismo componente de prueba
- Esto es temporal solo para verificar que el sidebar funciona
- Cada ruta tendrá su propio componente específico más adelante

---

## 🐛 Si no ves el sidebar:

1. **Verifica la consola del navegador** (F12) para errores
2. **Asegúrate de que el frontend esté corriendo** (`npm start`)
3. **Verifica que estés en la ruta correcta** (`/comercial/dashboard`)
4. **Comprueba que tu usuario tenga los permisos** necesarios

---

**¡Listo para probar!** 🎉

Navega a: **http://localhost:4200/comercial/dashboard**
