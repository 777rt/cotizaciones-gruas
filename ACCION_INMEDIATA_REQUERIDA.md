# ⚠️ ACCIÓN INMEDIATA REQUERIDA

## Error Actual: 500 Internal Server Error al Crear Cotizaciones

### 🔴 Causa
El backend está intentando crear registros en `cotizacion_historial` pero hay un problema de foreign key constraint.

---

## ✅ SOLUCIÓN - Sigue estos pasos AHORA:

### **Paso 1: Ejecutar Script SQL** (OBLIGATORIO)

1. **Abre MySQL Workbench** (o phpMyAdmin si lo prefieres)

2. **Conecta a tu base de datos local**

3. **Copia y pega este SQL completo**:

```sql
-- ============================================
-- SCRIPT PARA LIMPIAR DATOS HUÉRFANOS
-- ============================================

USE cotizaciones_gruas;

-- Deshabilitar modo seguro temporalmente
SET SQL_SAFE_UPDATES = 0;

-- 1. Eliminar registros huérfanos de cotizacion_historial
DELETE ch FROM cotizacion_historial ch
LEFT JOIN cotizaciones c ON ch.cotizacion_id = c.id
WHERE c.id IS NULL;

-- 2. Corregir usuario_id inválidos
UPDATE cotizacion_historial ch
LEFT JOIN users u ON ch.usuario_id = u.id
SET ch.usuario_id = 1
WHERE u.id IS NULL OR ch.usuario_id IS NULL;

-- 3. Verificar limpieza
SELECT 
    'Limpieza completada' as status,
    COUNT(*) as total_registros_historial
FROM cotizacion_historial;

-- Reactivar modo seguro
SET SQL_SAFE_UPDATES = 1;
```

4. **Haz clic en el botón de ejecutar** (⚡ o Ctrl+Shift+Enter)

5. **Verifica que diga**: "Limpieza completada"

---

### **Paso 2: Reiniciar el Backend**

Después de ejecutar el SQL:

1. **Ve a la terminal del backend**
2. **Presiona `Ctrl+C`** para detenerlo
3. **Ejecuta**: `npm start`
4. **Espera** a que diga "Nest application successfully started"

---

### **Paso 3: Probar Crear Cotización**

1. **Ve al formulario de cotizaciones** en el frontend
2. **Llena los campos obligatorios**:
   - Cliente
   - Fecha de emisión
   - Fecha de vigencia
   - IVA
   - Validez en días

3. **Haz clic en "Guardar"**
4. **Debería crear sin error 500**

---

## 📋 Checklist de Verificación

Antes de crear una cotización, verifica:

- [ ] ✅ Script SQL ejecutado correctamente
- [ ] ✅ Backend reiniciado
- [ ] ✅ Backend muestra "Nest application successfully started"
- [ ] ✅ No hay errores en la terminal del backend
- [ ] ✅ Frontend cargado en http://localhost:4200

---

## 🆘 Si el Error Persiste

Si después de ejecutar el SQL sigues viendo error 500:

### Opción A: Ver logs detallados del backend

En la terminal del backend, busca el error exacto. Debería mostrar algo como:

```
[Nest] ERROR [ExceptionsHandler] ...
QueryFailedError: ...
```

Copia ese error completo y compártelo.

### Opción B: Deshabilitar historial temporalmente

Si no puedes ejecutar el SQL ahora, puedes deshabilitar temporalmente la sincronización:

1. Abre: `backend/src/config/database.config.ts`
2. Asegúrate que diga:
```typescript
synchronize: false,
```
3. Reinicia el backend

---

## 📝 Resumen de Problemas y Soluciones

| Problema | Estado | Solución |
|----------|--------|----------|
| Error 500 crear cotización | ❌ PENDIENTE | Ejecutar SQL arriba |
| Error CORS geocoding | ✅ RESUELTO | Proxy en backend |
| Error 403/503 Nominatim | ✅ RESUELTO | Photon API |
| Certificados SSL | ✅ RESUELTO | httpsAgent agregado |
| Transformación campos | ✅ RESUELTO | TransformEmptyToUndefined |

---

## ⏱️ Tiempo Estimado

- Ejecutar SQL: **1 minuto**
- Reiniciar backend: **30 segundos**
- Probar cotización: **2 minutos**

**Total: ~4 minutos**

---

## 🎯 Resultado Esperado

Después de seguir estos pasos:

✅ Podrás crear cotizaciones sin error 500  
✅ La búsqueda de direcciones funcionará  
✅ Todos los campos numéricos opcionales funcionarán correctamente  

---

**EJECUTA EL SQL AHORA Y REINICIA EL BACKEND** 🚀
