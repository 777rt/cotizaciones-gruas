# Guía de Solución - Mapa Fragmentado

## Problema
El mapa de Leaflet se ve fragmentado porque los estilos CSS no se cargaron correctamente.

## Solución

### Paso 1: Detener el servidor de desarrollo
Presiona `Ctrl + C` en la terminal donde está corriendo `npm start` del frontend.

### Paso 2: Limpiar caché y reinstalar
```powershell
cd frontend
Remove-Item -Recurse -Force .angular
npm run build
```

### Paso 3: Reiniciar el servidor
```powershell
npm start
```

### Paso 4: Verificar que Leaflet CSS se cargó
Abre las DevTools del navegador (F12) y verifica en la pestaña "Network" que se cargó:
- `leaflet.css`

## Verificación Rápida

Si el problema persiste, verifica que `angular.json` tenga:

```json
"styles": [
  "node_modules/leaflet/dist/leaflet.css",
  "src/styles.css"
],
```

## Alternativa: Importar CSS directamente

Si el problema continúa, puedes importar Leaflet CSS directamente en `styles.css`:

```css
@import 'leaflet/dist/leaflet.css';
```

## Notas
- El servidor DEBE reiniciarse después de modificar `angular.json`
- Los cambios en `angular.json` no se detectan automáticamente en hot-reload
