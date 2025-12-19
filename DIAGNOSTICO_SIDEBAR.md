# 🔍 Diagnóstico: Sidebar No Aparece

## Pasos para Diagnosticar el Problema

### 1. **Verificar la Consola del Navegador**
Abre las herramientas de desarrollo (F12) y revisa la pestaña **Console**:

- ¿Hay errores en rojo?
- ¿Hay advertencias sobre componentes no encontrados?
- ¿Hay errores de imports o módulos?

**Errores comunes a buscar:**
- `Can't bind to 'menuItems' since it isn't a known property`
- `Component not found`
- `Module not found`

---

### 2. **Verificar que Estás en la Ruta Correcta**
Asegúrate de estar navegando a:
```
http://localhost:4200/comercial/dashboard
```

**NO** a:
- `/dashboard` (dashboard general)
- `/admin/home` (dashboard admin)
- `/cotizaciones` (lista de cotizaciones)

---

### 3. **Verificar el HTML Renderizado**
En las herramientas de desarrollo, ve a la pestaña **Elements** o **Inspector**:

1. Busca el elemento `<app-sidebar>`
2. ¿Está presente en el DOM?
3. ¿Tiene la clase `sidebar-menu`?
4. ¿Tiene la clase `open` en móvil?

**Estructura esperada:**
```html
<section class="comercial-layout">
  <app-sidebar>
    <aside class="sidebar-menu">
      <!-- contenido del sidebar -->
    </aside>
  </app-sidebar>
  <div class="main-content-wrapper">
    <!-- contenido principal -->
  </div>
</section>
```

---

### 4. **Verificar los Estilos CSS**
En las herramientas de desarrollo, selecciona el elemento `<aside class="sidebar-menu">`:

**Verifica estos estilos:**
- `position: fixed` ✅
- `left: 0` ✅
- `width: 280px` ✅
- `transform: translateX(0)` en desktop ✅
- `z-index: 50` ✅

**Si ves:**
- `transform: translateX(-100%)` → El sidebar está oculto
- `display: none` → El sidebar está oculto
- `width: 0` → El sidebar no tiene ancho

---

### 5. **Forzar la Visibilidad (Prueba Temporal)**
En la consola del navegador, ejecuta:

```javascript
document.querySelector('.sidebar-menu').style.transform = 'translateX(0)';
document.querySelector('.sidebar-menu').style.display = 'block';
```

¿Aparece el sidebar? 
- **SÍ** → El problema es CSS
- **NO** → El problema es que el componente no se está renderizando

---

### 6. **Verificar que el Componente se Está Cargando**
En la consola del navegador, ejecuta:

```javascript
console.log(document.querySelector('app-sidebar'));
console.log(document.querySelector('.sidebar-menu'));
```

**Resultado esperado:**
- Ambos deben devolver elementos HTML, no `null`

**Si devuelve `null`:**
- El componente no se está renderizando
- Hay un problema con el routing o los imports

---

### 7. **Verificar el Ancho de la Pantalla**
El sidebar se oculta automáticamente en móvil. Verifica:

```javascript
console.log('Ancho de ventana:', window.innerWidth);
```

- **< 1024px** → Móvil (sidebar oculto por defecto)
- **≥ 1024px** → Desktop (sidebar visible)

**Si estás en móvil:**
- Haz clic en el botón hamburguesa (☰)
- O agranda la ventana del navegador

---

### 8. **Verificar que el Frontend se Recompiló**
Después de los cambios, el frontend debe recompilarse automáticamente.

En la terminal donde corre `npm start`, busca:
```
✔ Compiled successfully
```

**Si ves errores:**
- Copia el error completo
- Puede haber un problema de sintaxis o imports

---

### 9. **Limpiar Caché y Recargar**
A veces el navegador cachea los archivos antiguos:

1. **Ctrl + Shift + R** (recarga forzada)
2. O abre en modo incógnito
3. O limpia la caché del navegador

---

### 10. **Verificar Permisos de Usuario**
El área comercial requiere ciertos roles:

```typescript
data: { roles: ['administrador', 'comercial', 'gerente_comercial'] }
```

**Verifica tu usuario:**
```javascript
// En la consola del navegador
console.log(localStorage.getItem('currentUser'));
```

Busca el campo `"rol"` y verifica que sea uno de los permitidos.

---

## 🐛 Errores Comunes y Soluciones

### Error: "Can't bind to 'menuItems'"
**Solución:** El componente SidebarComponent no está exportando correctamente la interfaz MenuItem.

### Error: Sidebar aparece pero está vacío
**Solución:** Los menuItems no se están pasando correctamente. Verifica que `comercialMenuItems` esté definido en el componente.

### Error: Sidebar aparece solo en móvil
**Solución:** El CSS no tiene el media query correcto. Verifica que exista:
```css
@media (min-width: 1024px) {
  .sidebar-menu {
    transform: translateX(0) !important;
  }
}
```

### Error: Sidebar aparece pero no se ve el contenido
**Solución:** Verifica que el `main-content-wrapper` tenga el margen correcto:
```css
@media (min-width: 1024px) {
  .main-content-wrapper {
    margin-left: 280px !important;
  }
}
```

---

## 📸 Captura de Pantalla

Por favor, toma una captura de pantalla de:
1. La página completa
2. La consola del navegador (pestaña Console)
3. El inspector de elementos mostrando la estructura HTML

Esto ayudará a identificar el problema exacto.

---

## 🔄 Último Recurso: Reiniciar el Frontend

Si nada funciona:

1. **Detén el servidor** (Ctrl + C en la terminal)
2. **Limpia node_modules** (opcional):
   ```bash
   rm -rf node_modules/.cache
   ```
3. **Reinicia el servidor**:
   ```bash
   npm start
   ```

---

**¿Qué encontraste en el diagnóstico?** Comparte los resultados y podemos continuar desde ahí.
