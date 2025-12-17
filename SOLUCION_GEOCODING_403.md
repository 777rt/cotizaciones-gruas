# SOLUCIÓN AL ERROR 403 DE NOMINATIM

## Cambios Implementados ✅

He actualizado el `GeocodingService` con las siguientes mejoras:

### 1. **Headers Apropiados**
```typescript
'User-Agent': 'CotizacionesGruasApp/1.0 (contacto@gruastorres.cl)'
'Accept-Language': 'es-CL,es;q=0.9'
'Accept': 'application/json'
'Referer': 'http://localhost:4200'
```

### 2. **Rate Limiting**
- Espera mínimo **1 segundo** entre peticiones
- Cumple con la política de uso de Nominatim
- Previene bloqueos por demasiadas peticiones

### 3. **Mejor Manejo de Errores**
- Logs detallados cuando hay error 403
- Timeout de 10 segundos
- Devuelve array vacío en caso de error (no rompe el frontend)

---

## 🧪 Prueba Ahora

1. **Reinicia el backend** (si no se reinició automáticamente)
2. **Intenta buscar una dirección** en el formulario de cotizaciones
3. **Espera al menos 1 segundo** entre búsquedas

---

## 🔄 Solución Alternativa: Usar API de Google Maps

Si Nominatim sigue dando problemas, puedes cambiar a Google Maps Geocoding API:

### Paso 1: Obtener API Key de Google
1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un proyecto o selecciona uno existente
3. Habilita "Geocoding API" y "Places API"
4. Crea una API Key

### Paso 2: Actualizar el Servicio

Reemplaza el contenido de `geocoding.service.ts` con:

```typescript
import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class GeocodingService {
    private readonly GOOGLE_API_KEY = 'TU_API_KEY_AQUI'; // Cambiar por tu key
    private axiosInstance;

    constructor() {
        this.axiosInstance = axios.create({
            timeout: 10000
        });
    }

    async searchAddress(query: string) {
        try {
            console.log(`GeocodingService (Google): Searching for "${query}"`);
            
            const response = await this.axiosInstance.get('https://maps.googleapis.com/maps/api/geocode/json', {
                params: {
                    address: query,
                    key: this.GOOGLE_API_KEY,
                    region: 'cl', // Chile
                    language: 'es'
                }
            });

            if (response.data.status === 'OK') {
                // Transformar respuesta de Google al formato de Nominatim
                const results = response.data.results.slice(0, 5).map(result => ({
                    display_name: result.formatted_address,
                    lat: result.geometry.location.lat.toString(),
                    lon: result.geometry.location.lng.toString()
                }));
                
                console.log(`GeocodingService: Found ${results.length} results`);
                return results;
            } else {
                console.error('Google Geocoding Error:', response.data.status);
                return [];
            }
        } catch (error) {
            console.error('GeocodingService Error:', error.message);
            return [];
        }
    }
}
```

### Paso 3: Configurar la API Key de forma segura

**Opción A - Variables de Entorno (Recomendado)**

1. Edita `.env` en el backend:
```env
GOOGLE_MAPS_API_KEY=tu_api_key_aqui
```

2. Actualiza el servicio:
```typescript
private readonly GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
```

**Opción B - Hardcoded (Solo desarrollo)**
```typescript
private readonly GOOGLE_API_KEY = 'AIzaSy...'; // Tu key
```

---

## 📊 Comparación de APIs

| Característica | Nominatim (OSM) | Google Maps |
|----------------|-----------------|-------------|
| **Costo** | Gratis | Gratis hasta 40k peticiones/mes |
| **Rate Limit** | 1 req/segundo | 50 req/segundo |
| **Precisión** | Buena | Excelente |
| **Cobertura Chile** | Buena | Excelente |
| **Requiere API Key** | No | Sí |
| **Política de Uso** | Estricta | Flexible |

---

## 🐛 Debugging

Si sigue sin funcionar, verifica:

1. **Logs del backend**: Busca mensajes de `GeocodingService`
2. **Network tab**: Verifica que la petición llegue al backend
3. **IP bloqueada**: Si usas VPN, intenta sin ella
4. **Firewall**: Verifica que no esté bloqueando peticiones a Nominatim

### Comando para probar manualmente:

```bash
curl -H "User-Agent: CotizacionesGruasApp/1.0" \
     "https://nominatim.openstreetmap.org/search?format=json&q=Santiago+Chile&limit=1"
```

Si esto falla, tu IP puede estar bloqueada temporalmente.

---

## ✅ Estado Actual

- ✅ Headers correctos según política de Nominatim
- ✅ Rate limiting implementado (1 req/segundo)
- ✅ Mejor manejo de errores
- ✅ Timeout configurado
- ✅ Logs informativos

**Prueba la búsqueda de direcciones ahora. Si persiste el error 403, considera usar Google Maps API.**
