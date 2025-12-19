# Gestión Dinámica de Verbosidad de Logging (Runtime Level Setting)

## 🎯 Objetivo

Permitir al administrador ajustar los niveles de logging en **tiempo de ejecución** sin reiniciar la aplicación, equilibrando la necesidad de detalle forense con los costos operativos de ingesta de logs (FinOps).

---

## 💰 **Problema: Costos de Ingesta de Logs**

### **Escenario Típico:**

**Producción con DEBUG activado:**
- 📊 Volumen de logs: **~500 GB/mes**
- 💵 Costo de ingesta (ELK/Datadog): **~$1,500/mes**
- ⚠️ **Problema**: 90% de los logs son innecesarios en operación normal

**Producción con INFO/WARN:**
- 📊 Volumen de logs: **~50 GB/mes**
- 💵 Costo de ingesta: **~$150/mes**
- ✅ **Ahorro**: **$1,350/mes** (90% de reducción)

### **Dilema del Administrador:**

❌ **Opción 1**: Mantener DEBUG siempre → **Costos innecesarios**  
❌ **Opción 2**: Mantener INFO siempre → **Falta de detalle en incidentes**  
✅ **Solución**: **Gestión dinámica** → **Bajo costo + Alto detalle cuando se necesita**

---

## 🏗️ **Arquitectura Implementada**

```
┌─────────────────────────────────────────────────────────┐
│                  Admin Dashboard                        │
│                        ↓                                │
│              API REST /logging/*                        │
│                        ↓                                │
│          DynamicLoggingService                          │
│     ┌────────────────────────────────┐                 │
│     │ Configuración por Módulo:      │                 │
│     │ - pricing-engine: INFO         │                 │
│     │ - erp-connector: WARN          │                 │
│     │ - database: WARN               │                 │
│     │ - global: INFO                 │                 │
│     └────────────────────────────────┘                 │
│                        ↓                                │
│          ObservabilityLogger                            │
│     (verifica nivel antes de emitir)                    │
│                        ↓                                │
│    ✅ Log habilitado → Emitir                          │
│    ❌ Log no habilitado → Descartar (ahorro)           │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 **Uso: API REST**

### **1. Ver Configuración Actual**

```bash
GET /logging/config

Response:
{
  "globalLevel": "info",
  "modules": [
    {
      "module": "pricing-engine",
      "level": "info",
      "enabled": true,
      "updatedAt": "2025-12-19T08:00:00Z"
    },
    {
      "module": "erp-connector",
      "level": "warning",
      "enabled": true,
      "updatedAt": "2025-12-19T08:00:00Z"
    }
  ]
}
```

---

### **2. Cambiar Nivel de un Módulo Específico**

**Escenario**: Incidente en cálculo de tarifas, necesitas DEBUG solo en `pricing-engine`

```bash
PUT /logging/module
Content-Type: application/json
Authorization: Bearer <token>

{
  "module": "pricing-engine",
  "level": "debug",
  "reason": "Debugging cálculo incorrecto de tarifa LTL"
}

Response:
{
  "success": true,
  "message": "Nivel de pricing-engine cambiado a debug",
  "config": {
    "module": "pricing-engine",
    "level": "debug",
    "enabled": true,
    "updatedAt": "2025-12-19T08:30:00Z",
    "updatedBy": "Juan Pérez",
    "reason": "Debugging cálculo incorrecto de tarifa LTL"
  },
  "changedBy": "Juan Pérez",
  "timestamp": "2025-12-19T08:30:00Z"
}
```

**Resultado:**
- ✅ `pricing-engine` ahora emite logs DEBUG
- ✅ Otros módulos siguen en INFO/WARN (bajo volumen)
- ✅ Ahorro de costos: Solo aumenta logs del módulo afectado

---

### **3. Modo de Emergencia (Incidente Crítico)**

**Escenario**: Incidente crítico que afecta múltiples módulos

```bash
POST /logging/emergency/enable
Content-Type: application/json
Authorization: Bearer <token>

{
  "reason": "Incidente crítico: Fallo masivo en sincronización de tarifas"
}

Response:
{
  "success": true,
  "message": "⚠️ MODO DE EMERGENCIA ACTIVADO - Todos los niveles elevados a DEBUG",
  "warning": "Esto generará un alto volumen de logs. Desactivar cuando se resuelva el incidente.",
  "globalLevel": "debug",
  "changedBy": "Juan Pérez",
  "reason": "Incidente crítico: Fallo masivo en sincronización de tarifas",
  "timestamp": "2025-12-19T09:00:00Z"
}
```

**Resultado:**
- ⚠️ **TODOS** los módulos en DEBUG
- ⚠️ **Alto volumen** de logs (pero necesario para resolver incidente)
- ✅ **Temporal**: Desactivar cuando se resuelva

---

### **4. Desactivar Modo de Emergencia**

```bash
POST /logging/emergency/disable
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "✅ Modo de emergencia desactivado - Niveles restablecidos",
  "globalLevel": "info",
  "changedBy": "Juan Pérez",
  "timestamp": "2025-12-19T10:00:00Z"
}
```

---

### **5. Ver Historial de Cambios**

```bash
GET /logging/history?limit=10

Response:
{
  "history": [
    {
      "timestamp": "2025-12-19T10:00:00Z",
      "module": "global",
      "previousLevel": "debug",
      "newLevel": "info",
      "changedBy": "Juan Pérez",
      "reason": "Modo de emergencia desactivado"
    },
    {
      "timestamp": "2025-12-19T09:00:00Z",
      "module": "global",
      "previousLevel": "info",
      "newLevel": "debug",
      "changedBy": "Juan Pérez",
      "reason": "EMERGENCIA: Fallo masivo en sincronización de tarifas"
    }
  ],
  "total": 2
}
```

---

## 💻 **Uso Programático**

### **Ejemplo 1: Logger con Módulo Específico**

```typescript
import { Injectable } from '@nestjs/common';
import { ObservabilityLogger, LogCategory, LoggingModule } from '../common/observability';

@Injectable()
export class PricingEngineService {
    // Logger específico para este módulo
    private readonly logger = new ObservabilityLogger(
        'pricing-engine',
        LoggingModule.PRICING_ENGINE  // ← Módulo específico
    );

    async calcularTarifa(data: any) {
        // Este log solo se emite si pricing-engine tiene DEBUG habilitado
        this.logger.debug(
            'Iniciando cálculo de tarifa',
            LogCategory.COTIZACION,
            { data }
        );

        // Este log SIEMPRE se emite (ERROR siempre está habilitado)
        this.logger.error(
            'Error en cálculo',
            LogCategory.COTIZACION,
            error
        );
    }
}
```

---

### **Ejemplo 2: Cambiar Nivel Programáticamente**

```typescript
import { Injectable } from '@nestjs/common';
import { DynamicLoggingService, LoggingModule, LogLevel } from '../common/observability';

@Injectable()
export class AdminService {
    constructor(
        private readonly loggingService: DynamicLoggingService,
    ) {}

    async investigarIncidente(moduloAfectado: string) {
        // Elevar nivel del módulo afectado
        this.loggingService.setModuleLevel(
            LoggingModule.PRICING_ENGINE,
            LogLevel.DEBUG,
            'admin',
            'Investigación de incidente'
        );

        // Realizar investigación...

        // Volver a nivel normal
        this.loggingService.setModuleLevel(
            LoggingModule.PRICING_ENGINE,
            LogLevel.INFO,
            'admin',
            'Incidente resuelto'
        );
    }
}
```

---

## 📊 **Módulos Disponibles**

```typescript
enum LoggingModule {
    // Módulos de negocio
    PRICING_ENGINE = 'pricing-engine',
    QUOTATION_SERVICE = 'quotation-service',
    CLIENT_SERVICE = 'client-service',
    EQUIPMENT_SERVICE = 'equipment-service',
    
    // Integraciones externas
    ERP_CONNECTOR = 'erp-connector',
    CRM_CONNECTOR = 'crm-connector',
    TARIFF_SYNC = 'tariff-sync',
    
    // Infraestructura
    DATABASE = 'database',
    CACHE = 'cache',
    API_GATEWAY = 'api-gateway',
    
    // Sistema
    AUTHENTICATION = 'authentication',
    AUTHORIZATION = 'authorization',
    OBSERVABILITY = 'observability',
    
    // Global (afecta a todos)
    GLOBAL = 'global',
}
```

---

## 🎯 **Niveles de Log Disponibles**

```typescript
enum LogLevel {
    EMERGENCY = 'emergency',  // 0 - Sistema inutilizable
    ALERT = 'alert',          // 1 - Acción inmediata requerida
    CRITICAL = 'critical',    // 2 - Condiciones críticas
    ERROR = 'error',          // 3 - Errores
    WARNING = 'warning',      // 4 - Advertencias
    NOTICE = 'notice',        // 5 - Normal pero significativo
    INFO = 'info',            // 6 - Informativo
    DEBUG = 'debug',          // 7 - Depuración detallada
}
```

**Recomendaciones:**
- **Producción normal**: `INFO` o `WARNING`
- **Desarrollo**: `DEBUG`
- **Incidente crítico**: `DEBUG` (solo módulos afectados)

---

## 💰 **Optimización de Costos FinOps**

### **Escenario Real:**

**Sistema con 10 módulos:**

| Módulo | Nivel Normal | Nivel Incidente | Volumen Normal | Volumen Incidente |
|--------|--------------|-----------------|----------------|-------------------|
| pricing-engine | INFO | DEBUG | 5 GB/mes | 50 GB/mes |
| erp-connector | WARN | DEBUG | 2 GB/mes | 20 GB/mes |
| database | WARN | WARN | 3 GB/mes | 3 GB/mes |
| api-gateway | INFO | INFO | 10 GB/mes | 10 GB/mes |
| Otros (6) | INFO | INFO | 30 GB/mes | 30 GB/mes |
| **TOTAL** | **50 GB/mes** | **113 GB/mes** |

**Costos (ELK/Datadog a $3/GB):**
- **Operación normal**: 50 GB × $3 = **$150/mes**
- **Durante incidente (1 día)**: 113 GB ÷ 30 × $3 = **$11.30/día**
- **Ahorro vs DEBUG siempre**: **$1,350/mes** (90%)

---

## 🔄 **Flujo de Trabajo Típico**

### **1. Operación Normal (24/7)**
```
Global: INFO
pricing-engine: INFO
erp-connector: WARN
database: WARN
→ Volumen: ~50 GB/mes
→ Costo: ~$150/mes
```

### **2. Incidente Detectado (15:30)**
```bash
# Admin detecta problema en cálculo de tarifas
PUT /logging/module
{
  "module": "pricing-engine",
  "level": "debug",
  "reason": "Debugging cálculo incorrecto"
}

→ pricing-engine: DEBUG
→ Otros: INFO/WARN
→ Volumen adicional: ~2 GB/día
→ Costo adicional: ~$6/día
```

### **3. Investigación (15:30 - 17:00)**
```
- Logs DEBUG de pricing-engine permiten identificar el problema
- Otros módulos siguen en INFO/WARN (bajo volumen)
```

### **4. Incidente Resuelto (17:00)**
```bash
PUT /logging/module
{
  "module": "pricing-engine",
  "level": "info",
  "reason": "Incidente resuelto"
}

→ Volver a operación normal
→ Volumen: ~50 GB/mes
```

---

## 🎯 **Beneficios**

✅ **Ahorro de Costos**: 90% de reducción vs DEBUG siempre  
✅ **Sin Reinicio**: Cambios en tiempo real  
✅ **Granularidad**: Control por módulo  
✅ **Auditoría**: Historial de cambios  
✅ **Modo Emergencia**: Activación rápida en crisis  
✅ **Flexibilidad**: API REST + Uso programático  

---

## 📚 **Endpoints Disponibles**

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/logging/config` | Ver configuración actual |
| GET | `/logging/modules` | Listar todos los módulos |
| GET | `/logging/modules/:module` | Ver configuración de un módulo |
| GET | `/logging/history` | Ver historial de cambios |
| GET | `/logging/levels` | Listar niveles disponibles |
| GET | `/logging/stats` | Estadísticas de uso |
| PUT | `/logging/module` | Cambiar nivel de un módulo |
| PUT | `/logging/global` | Cambiar nivel global |
| POST | `/logging/emergency/enable` | Activar modo emergencia |
| POST | `/logging/emergency/disable` | Desactivar modo emergencia |
| POST | `/logging/reset` | Restablecer a valores por defecto |
| GET | `/logging/export` | Exportar configuración |
| POST | `/logging/import` | Importar configuración |

---

**La gestión dinámica de niveles de logging permite equilibrar costos operativos con la necesidad de detalle forense, sin comprometer la capacidad de respuesta ante incidentes críticos.** 🚀
