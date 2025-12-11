# 🔐 Guía: Alertas Automáticas de Login

## ✅ Implementado

El sistema ahora genera **alertas automáticas** en estos casos:

### 1. 🚨 **Contraseña Incorrecta** (CRÍTICA)
**Cuándo:** Un usuario intenta iniciar sesión con contraseña incorrecta
**Tipo:** CRITICAL (Rojo)
**Mensaje:** 
> "El usuario 'nombre_usuario' (email@ejemplo.com) intentó iniciar sesión con una contraseña incorrecta. Si no fuiste tú, tu cuenta podría estar comprometida."

### 2. ⚠️ **Email Inexistente** (ADVERTENCIA)
**Cuándo:** Alguien intenta acceder con un email que no existe
**Tipo:** WARNING (Amarillo)
**Mensaje:**
> "Se intentó acceder con el email 'email@falso.com' que no existe en el sistema. Posible intento de acceso no autorizado."

### 3. ⚠️ **Cuenta Inactiva** (ADVERTENCIA)
**Cuándo:** Un usuario con cuenta inactiva intenta acceder
**Tipo:** WARNING (Amarillo)
**Mensaje:**
> "El usuario 'nombre_usuario' (email@ejemplo.com) intentó acceder pero su cuenta está en estado 'inactivo'. Verifica si necesita ser reactivada."

---

## 🧪 Cómo Probar

### Opción 1: Desde el Frontend

1. **Cerrar sesión** (si estás logueado)
2. **Ir a la página de login**: `http://localhost:4200/login`

#### Prueba A: Contraseña Incorrecta
```
Email: superadmin@gye.cl
Contraseña: password_incorrecto
```
→ Se creará una alerta CRÍTICA

#### Prueba B: Email Inexistente
```
Email: usuario_falso@test.com
Contraseña: cualquier_cosa
```
→ Se creará una alerta WARNING

#### Prueba C: Usuario Inactivo (requiere preparación)
```sql
-- Primero desactiva un usuario en la BD:
UPDATE usuarios SET estado = 'inactivo' WHERE id = 2;

-- Luego intenta login con ese usuario
```
→ Se creará una alerta WARNING

### Opción 2: Desde la API (Postman/curl)

```bash
# Contraseña incorrecta
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@gye.cl",
    "password": "password_malo"
  }'

# Email inexistente
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "hacker@malicioso.com",
    "password": "123456"
  }'
```

---

## 📊 Ver las Alertas Generadas

### En el Dashboard
1. Ve a: `http://localhost:4200/admin/home`
2. Busca el **Centro de Alertas**
3. Deberías ver las alertas generadas con:
   - 🚨 Icono rojo para CRÍTICAS
   - ⚠️ Icono amarillo para ADVERTENCIAS

### En la Base de Datos
```sql
SELECT * FROM system_alerts 
WHERE trigger_source = 'login' 
ORDER BY created_at DESC;
```

---

## 📧 Recibir Alertas por Email

Para recibir estas alertas por email:

1. **Actualiza tu email de usuario:**
   ```bash
   node update_user_email.js
   ```

2. **Configura las notificaciones:**
   - Ve a: `/notifications/config`
   - Activa: ✅ **Notificaciones por Email**
   - Trigger: **LOGIN**
   - Frecuencia: **Inmediata**
   - Guarda

3. **Prueba un login fallido**
   - Deberías recibir un email en `silvacruzrenato18@gmail.com`

---

## 🎯 Casos de Uso Reales

### Seguridad
- **Detectar ataques de fuerza bruta**: Múltiples alertas de contraseña incorrecta
- **Intentos de phishing**: Alertas de emails inexistentes
- **Cuentas comprometidas**: Alertas de login desde ubicaciones sospechosas

### Administración
- **Usuarios bloqueados**: Alertas de cuentas inactivas intentando acceder
- **Auditoría**: Registro completo de intentos de acceso

---

## 🔧 Personalización

### Cambiar el Mensaje de Alerta
Edita: `backend/src/modules/auth/auth.service.ts`

```typescript
await this.notificationsService.createAlert({
  type: AlertType.CRITICAL,
  title: 'Tu título personalizado',
  message: 'Tu mensaje personalizado',
  triggerSource: TriggerSource.LOGIN
});
```

### Agregar Más Triggers
Puedes agregar alertas en otros puntos:
- Cambio de contraseña
- Actualización de perfil
- Eliminación de datos
- Acceso a secciones sensibles

---

## 📝 Notas Importantes

1. **Las alertas NO bloquean el login**, solo registran el intento
2. **Todas las alertas quedan en la BD** para auditoría
3. **Los emails se envían solo si:**
   - El usuario tiene email configurado
   - Tiene notificaciones por email activadas
   - La frecuencia es "Inmediata"

---

¡Listo! Ahora tu sistema genera alertas automáticas de seguridad en tiempo real.
