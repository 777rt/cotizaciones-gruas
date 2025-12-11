# 📧 Guía Completa: Sistema de Notificaciones con Email

## 🎯 Resumen de lo Implementado

✅ **Centro de Alertas** - Widget visual en el dashboard
✅ **Configuración de Preferencias** - Página para gestionar notificaciones
✅ **Envío de Emails** - Integración con Nodemailer
✅ **Triggers Automáticos** - Detección de mantenimientos vencidos
✅ **Alertas Manuales** - API para crear alertas personalizadas

---

## 📧 Configuración de Email

### Opción 1: Gmail (Producción)

1. **Crear App Password en Gmail:**
   - Ve a https://myaccount.google.com/apppasswords
   - Genera una contraseña de aplicación
   - Copia la contraseña generada

2. **Configurar variables de entorno:**
   ```bash
   # Crea un archivo .env en /backend
   EMAIL_USER=tu-email@gmail.com
   EMAIL_PASSWORD=xxxx-xxxx-xxxx-xxxx
   ```

3. **Reinicia el backend** para que tome las variables

### Opción 2: Ethereal (Desarrollo/Pruebas)

Para usar emails de prueba (no se envían realmente):

1. Edita `backend/src/modules/notifications/email.service.ts`
2. Descomenta la línea:
   ```typescript
   // this.createEtherealTransporter();
   ```
3. Comenta la configuración de Gmail
4. Los emails se mostrarán en consola con un link de preview

---

## 🚀 Cómo Generar Alertas Automáticamente

### Método 1: Script de Prueba (Recomendado)

```bash
cd backend
node generate_test_alerts.js
```

Esto creará:
- 1 Alerta CRÍTICA (seguridad)
- 1 Alerta WARNING (licencia)
- 1 Alerta INFO (sistema)
- 1 Mantenimiento vencido (para trigger automático)

### Método 2: Trigger Manual de Mantenimientos

```bash
curl -X POST http://localhost:3000/api/v1/notifications/check-triggers \
  -H "Authorization: Bearer TU_TOKEN"
```

Esto verificará:
- Mantenimientos con `fecha_programada` < HOY
- Estado != COMPLETADO
- Creará alertas WARNING automáticamente

### Método 3: API Manual

```bash
curl -X POST http://localhost:3000/api/v1/notifications/alerts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN" \
  -d '{
    "type": "critical",
    "title": "Alerta de Prueba",
    "message": "Esto es una prueba del sistema",
    "triggerSource": "system"
  }'
```

---

## 📬 Cómo Probar el Envío de Emails

### Paso a Paso:

1. **Configura tus credenciales de email** (ver sección anterior)

2. **Ve a la Configuración de Alertas:**
   - Dashboard Admin → Centro de Alertas → ⚙️ Configuración
   - O directo: `http://localhost:4200/notifications/config`

3. **Activa las notificaciones:**
   - ✅ Notificaciones por Email
   - Frecuencia: **Inmediata** (importante!)
   - Guarda los cambios

4. **Genera una alerta de prueba:**
   ```bash
   node generate_test_alerts.js
   ```

5. **Verifica tu email:**
   - Deberías recibir 3 emails (uno por cada alerta)
   - Revisa también la carpeta de spam

6. **Revisa los logs del backend:**
   ```
   [EMAIL] Enviado a tu-email@gmail.com: <message-id>
   ```

---

## 🎨 Tipos de Alertas y Colores

| Tipo | Color | Icono | Uso |
|------|-------|-------|-----|
| **CRITICAL** | Rojo | 🚨 | Fallos críticos, seguridad |
| **WARNING** | Amarillo | ⚠️ | Advertencias, vencimientos |
| **INFO** | Azul | ℹ️ | Información general |

---

## 🔧 Triggers Automáticos Disponibles

### 1. Mantenimientos Vencidos
- **Trigger:** `checkTriggers()` en NotificationsService
- **Condición:** `fecha_programada < HOY` AND `estado != COMPLETADO`
- **Tipo:** WARNING
- **Source:** LICENSE

### 2. Intentos de Login Fallidos (Futuro)
- **Trigger:** Después de 5 intentos fallidos
- **Tipo:** CRITICAL
- **Source:** LOGIN

### 3. Caída de Transacciones (Futuro)
- **Trigger:** Volumen < 50% del promedio
- **Tipo:** WARNING
- **Source:** TRANSACTION

---

## 📊 Frecuencias de Email

| Frecuencia | Comportamiento |
|------------|----------------|
| **Inmediata** | Email instantáneo al crear alerta |
| **Resumen Diario** | 1 email al día con todas las alertas |
| **Resumen Semanal** | 1 email semanal con resumen |

**Nota:** Actualmente solo está implementado "Inmediata". Los resúmenes requieren un cron job.

---

## 🐛 Troubleshooting

### No recibo emails

1. **Verifica las variables de entorno:**
   ```bash
   echo $EMAIL_USER
   echo $EMAIL_PASSWORD
   ```

2. **Revisa los logs del backend:**
   - Busca `[EMAIL] Enviado a...`
   - O `[EMAIL] Error enviando...`

3. **Verifica la configuración:**
   ```bash
   curl http://localhost:3000/api/v1/notifications/config \
     -H "Authorization: Bearer TU_TOKEN"
   ```
   
   Debe mostrar `emailEnabled: true` y `frequency: 'immediate'`

### Las alertas no aparecen

1. **Verifica que existan en BD:**
   ```sql
   SELECT * FROM system_alerts WHERE is_read = 0;
   ```

2. **Recarga el Centro de Alertas:**
   - Click en el botón 🔄 Refresh

3. **Verifica la consola del navegador:**
   - F12 → Console → Busca errores

---

## 📝 Próximos Pasos Sugeridos

1. **Implementar SMS con Twilio:**
   ```bash
   npm install twilio
   ```

2. **Agregar Cron Jobs para resúmenes:**
   ```bash
   npm install @nestjs/schedule
   ```

3. **Crear templates de email más elaborados:**
   - Usar Handlebars para plantillas dinámicas
   - Agregar logo de la empresa
   - Incluir botones de acción

4. **Dashboard de métricas de notificaciones:**
   - Tasa de apertura de emails
   - Alertas más frecuentes
   - Tiempo de respuesta

---

## 🎉 ¡Listo!

Tu sistema de notificaciones está completamente funcional. Ahora puedes:

✅ Ver alertas en tiempo real
✅ Configurar preferencias personalizadas
✅ Recibir emails automáticos
✅ Generar alertas desde múltiples fuentes

**¿Necesitas ayuda adicional?** Revisa los logs o contacta al equipo de desarrollo.
