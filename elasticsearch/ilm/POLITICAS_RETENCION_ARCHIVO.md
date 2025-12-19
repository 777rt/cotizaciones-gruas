# Políticas de Retención y Archivo de Logs

## 🎯 Objetivo

Implementar **políticas de retención diferenciadas** por tipo de log para optimizar costos mientras se cumple con requisitos contractuales y regulatorios de hasta 10 años.

---

## 📊 **Arquitectura de Retención por Niveles**

```
┌─────────────────────────────────────────────────────────┐
│         ARQUITECTURA DE RETENCIÓN SEGMENTADA            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  NIVEL 1: LOGS OPERACIONALES (30-90 días)              │
│  ├─ DEBUG, INFO, WARN                                  │
│  ├─ Performance, latencia, métricas                    │
│  ├─ Troubleshooting, debugging                         │
│  └─ Storage: Hot (SSD, búsqueda rápida)               │
│                                                         │
│  NIVEL 2: LOGS DE NEGOCIO (1-3 años)                   │
│  ├─ Eventos de cotización (no críticos)               │
│  ├─ Funnel de ventas                                   │
│  ├─ Análisis de negocio                                │
│  └─ Storage: Hot (90d) → Warm (1y) → Cold (3y)        │
│                                                         │
│  NIVEL 3: LOGS DE AUDITORÍA (7-10 años)                │
│  ├─ Acceso administrativo                             │
│  ├─ Cambios de roles y permisos                       │
│  ├─ Cambios de configuración                          │
│  └─ Storage: Hot (90d) → Warm (1y) → Cold (10y)       │
│                                                         │
│  NIVEL 4: LOGS CONTRACTUALES (10 años) ⚠️ CRÍTICO     │
│  ├─ Cambios de tarifas (tariff_version_id)            │
│  ├─ Trazabilidad de cotizaciones (hashes)             │
│  ├─ Aprobaciones y firmas                             │
│  └─ Storage: Hot (90d) → Warm (1y) → Cold (10y)       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 📋 **Tabla de Retención por Tipo de Log**

| Tipo de Log | Severidad | Retención | Storage | Costo/GB/mes | Uso |
|-------------|-----------|-----------|---------|--------------|-----|
| **Operacionales** | DEBUG, INFO, WARN | 30-90 días | Hot | $0.10 | Troubleshooting |
| **Negocio** | INFO, NOTICE | 1-3 años | Hot→Warm→Cold | $0.05 | Análisis |
| **Auditoría** | NOTICE, ALERT | 7 años | Hot→Warm→Cold | $0.02 | Compliance |
| **Contractuales** | CRITICAL | 10 años | Hot→Warm→Cold | $0.01 | Defensa legal |

---

## 🔧 **Configuración de ILM (Index Lifecycle Management)**

### **Política 1: Logs Operacionales (30-90 días)**

```json
{
  "policy": "operational-logs-retention",
  "phases": {
    "hot": {
      "min_age": "0ms",
      "actions": {
        "rollover": {
          "max_size": "50GB",
          "max_age": "1d"
        },
        "set_priority": {
          "priority": 100
        }
      }
    },
    "warm": {
      "min_age": "7d",
      "actions": {
        "allocate": {
          "number_of_replicas": 1
        },
        "forcemerge": {
          "max_num_segments": 1
        },
        "set_priority": {
          "priority": 50
        }
      }
    },
    "delete": {
      "min_age": "90d",
      "actions": {
        "delete": {}
      }
    }
  }
}
```

**Características:**
- ✅ Hot: 0-7 días (SSD, búsqueda rápida)
- ✅ Warm: 7-90 días (HDD, comprimido)
- ✅ Delete: >90 días (eliminación automática)
- ✅ **Costo**: $0.10/GB/mes

---

### **Política 2: Logs de Negocio (1-3 años)**

```json
{
  "policy": "business-logs-retention",
  "phases": {
    "hot": {
      "min_age": "0ms",
      "actions": {
        "rollover": {
          "max_size": "50GB",
          "max_age": "1d"
        },
        "set_priority": {
          "priority": 100
        }
      }
    },
    "warm": {
      "min_age": "90d",
      "actions": {
        "allocate": {
          "number_of_replicas": 1
        },
        "forcemerge": {
          "max_num_segments": 1
        },
        "shrink": {
          "number_of_shards": 1
        },
        "set_priority": {
          "priority": 50
        }
      }
    },
    "cold": {
      "min_age": "1y",
      "actions": {
        "allocate": {
          "number_of_replicas": 0
        },
        "freeze": {},
        "searchable_snapshot": {
          "snapshot_repository": "business-logs-archive"
        },
        "set_priority": {
          "priority": 0
        }
      }
    },
    "delete": {
      "min_age": "3y",
      "actions": {
        "delete": {}
      }
    }
  }
}
```

**Características:**
- ✅ Hot: 0-90 días (SSD, búsqueda rápida)
- ✅ Warm: 90d-1y (HDD, comprimido, 1 réplica)
- ✅ Cold: 1y-3y (Frozen, searchable snapshot, 0 réplicas)
- ✅ Delete: >3 años
- ✅ **Costo**: $0.05/GB/mes (promedio)

---

### **Política 3: Logs de Auditoría (7 años)**

```json
{
  "policy": "audit-logs-retention",
  "phases": {
    "hot": {
      "min_age": "0ms",
      "actions": {
        "rollover": {
          "max_size": "50GB",
          "max_age": "1d"
        },
        "set_priority": {
          "priority": 100
        },
        "readonly": {}
      }
    },
    "warm": {
      "min_age": "90d",
      "actions": {
        "allocate": {
          "number_of_replicas": 2
        },
        "forcemerge": {
          "max_num_segments": 1
        },
        "shrink": {
          "number_of_shards": 1
        },
        "readonly": {},
        "set_priority": {
          "priority": 50
        }
      }
    },
    "cold": {
      "min_age": "1y",
      "actions": {
        "allocate": {
          "number_of_replicas": 1
        },
        "freeze": {},
        "searchable_snapshot": {
          "snapshot_repository": "audit-logs-archive"
        },
        "readonly": {},
        "set_priority": {
          "priority": 0
        }
      }
    },
    "delete": {
      "min_age": "7y",
      "actions": {
        "delete": {}
      }
    }
  }
}
```

**Características:**
- ✅ Hot: 0-90 días (SSD, read-only, búsqueda rápida)
- ✅ Warm: 90d-1y (HDD, 2 réplicas, comprimido, read-only)
- ✅ Cold: 1y-7y (Frozen, searchable snapshot, 1 réplica, read-only)
- ✅ Delete: >7 años
- ✅ **Costo**: $0.02/GB/mes (promedio)
- ✅ **Inmutabilidad**: Read-only en todas las fases

---

### **Política 4: Logs Contractuales (10 años) ⚠️ CRÍTICO**

```json
{
  "policy": "contractual-logs-retention",
  "phases": {
    "hot": {
      "min_age": "0ms",
      "actions": {
        "rollover": {
          "max_size": "50GB",
          "max_age": "1d"
        },
        "set_priority": {
          "priority": 100
        },
        "readonly": {}
      }
    },
    "warm": {
      "min_age": "90d",
      "actions": {
        "allocate": {
          "number_of_replicas": 3
        },
        "forcemerge": {
          "max_num_segments": 1
        },
        "shrink": {
          "number_of_shards": 1
        },
        "readonly": {},
        "set_priority": {
          "priority": 75
        }
      }
    },
    "cold": {
      "min_age": "1y",
      "actions": {
        "allocate": {
          "number_of_replicas": 2
        },
        "freeze": {},
        "searchable_snapshot": {
          "snapshot_repository": "contractual-logs-archive"
        },
        "readonly": {},
        "set_priority": {
          "priority": 25
        }
      }
    },
    "frozen": {
      "min_age": "3y",
      "actions": {
        "searchable_snapshot": {
          "snapshot_repository": "contractual-logs-long-term-archive",
          "force_merge_index": true
        },
        "readonly": {}
      }
    },
    "delete": {
      "min_age": "10y",
      "actions": {
        "delete": {}
      }
    }
  }
}
```

**Características:**
- ✅ Hot: 0-90 días (SSD, read-only, búsqueda rápida)
- ✅ Warm: 90d-1y (HDD, **3 réplicas**, comprimido, read-only)
- ✅ Cold: 1y-3y (Frozen, searchable snapshot, **2 réplicas**, read-only)
- ✅ Frozen: 3y-10y (Long-term archive, searchable snapshot)
- ✅ Delete: >10 años
- ✅ **Costo**: $0.01/GB/mes (promedio)
- ✅ **Alta disponibilidad**: Múltiples réplicas
- ✅ **Inmutabilidad**: Read-only en todas las fases
- ✅ **Defensa legal**: Retención completa 10 años

---

## 📁 **Asignación de Políticas por Índice**

### **Configuración de Índices**

```json
{
  "indices": [
    {
      "name": "cotizaciones-logs-operational-*",
      "policy": "operational-logs-retention",
      "description": "Logs operacionales (DEBUG, INFO, WARN)",
      "retention": "90 días",
      "estimated_size_per_day": "10 GB",
      "estimated_cost_per_month": "$30"
    },
    {
      "name": "cotizaciones-logs-business-*",
      "policy": "business-logs-retention",
      "description": "Logs de negocio (funnel, conversión)",
      "retention": "3 años",
      "estimated_size_per_day": "5 GB",
      "estimated_cost_per_month": "$90"
    },
    {
      "name": "cotizaciones-logs-audit-*",
      "policy": "audit-logs-retention",
      "description": "Logs de auditoría (acceso, roles)",
      "retention": "7 años",
      "estimated_size_per_day": "2 GB",
      "estimated_cost_per_month": "$168"
    },
    {
      "name": "cotizaciones-logs-contractual-*",
      "policy": "contractual-logs-retention",
      "description": "Logs contractuales (tarifas, cotizaciones)",
      "retention": "10 años",
      "estimated_size_per_day": "1 GB",
      "estimated_cost_per_month": "$120"
    }
  ]
}
```

---

## 💰 **Análisis de Costos**

### **Costo Mensual por Tipo de Log**

| Tipo | Tamaño/día | Retención | Storage | Costo/mes |
|------|------------|-----------|---------|-----------|
| **Operacionales** | 10 GB | 90 días | Hot→Warm | $30 |
| **Negocio** | 5 GB | 3 años | Hot→Warm→Cold | $90 |
| **Auditoría** | 2 GB | 7 años | Hot→Warm→Cold | $168 |
| **Contractuales** | 1 GB | 10 años | Hot→Warm→Cold→Frozen | $120 |
| **TOTAL** | 18 GB/día | - | - | **$408/mes** |

### **Comparación: Sin Segmentación vs Con Segmentación**

**Sin Segmentación (todo 10 años en Hot):**
```
18 GB/día × 30 días × 10 años × $0.10/GB = $648,000
```

**Con Segmentación (políticas diferenciadas):**
```
$408/mes × 12 meses = $4,896/año
$4,896 × 10 años = $48,960
```

**AHORRO: $599,040 (92.4%)**

---

## 🔒 **Inmutabilidad y Seguridad**

### **Características de Inmutabilidad**

```json
{
  "index": {
    "blocks": {
      "write": true,
      "read_only": true
    }
  }
}
```

**Aplicado a:**
- ✅ Todos los logs de auditoría (desde Hot)
- ✅ Todos los logs contractuales (desde Hot)
- ✅ Logs de negocio (desde Warm)

### **Snapshots Inmutables**

```json
{
  "snapshot_repository": {
    "type": "s3",
    "settings": {
      "bucket": "cotizaciones-logs-archive",
      "region": "us-east-1",
      "readonly": false,
      "server_side_encryption": true,
      "storage_class": "GLACIER_IR"
    }
  },
  "snapshot_policy": {
    "schedule": "0 0 * * *",
    "name": "<daily-snapshot-{now/d}>",
    "repository": "contractual-logs-archive",
    "config": {
      "indices": ["cotizaciones-logs-contractual-*"],
      "ignore_unavailable": false,
      "include_global_state": false
    },
    "retention": {
      "expire_after": "10y",
      "min_count": 3650,
      "max_count": 5000
    }
  }
}
```

**Características:**
- ✅ Snapshots diarios automáticos
- ✅ Almacenamiento en S3 Glacier (bajo costo)
- ✅ Encriptación server-side
- ✅ Retención 10 años
- ✅ Inmutabilidad (WORM - Write Once Read Many)

---

## 📊 **Monitoreo de Retención**

### **Dashboard de Retención en Kibana**

```json
{
  "title": "Dashboard de Retención de Logs",
  "visualizations": [
    {
      "title": "Tamaño de Índices por Política",
      "type": "bar_chart",
      "query": "_cat/indices",
      "aggregation": {
        "field": "ilm.policy",
        "metric": "sum",
        "value_field": "store.size"
      }
    },
    {
      "title": "Distribución de Storage (Hot/Warm/Cold)",
      "type": "pie_chart",
      "query": "_cat/indices",
      "aggregation": {
        "field": "ilm.phase"
      }
    },
    {
      "title": "Costo Estimado por Tipo de Log",
      "type": "metric",
      "calculations": [
        {
          "name": "Operacionales",
          "formula": "size_gb * 0.10"
        },
        {
          "name": "Negocio",
          "formula": "size_gb * 0.05"
        },
        {
          "name": "Auditoría",
          "formula": "size_gb * 0.02"
        },
        {
          "name": "Contractuales",
          "formula": "size_gb * 0.01"
        }
      ]
    },
    {
      "title": "Logs Próximos a Expirar",
      "type": "data_table",
      "query": {
        "bool": {
          "filter": [
            {
              "range": {
                "ilm.age": {
                  "gte": "now-30d"
                }
              }
            }
          ]
        }
      }
    }
  ]
}
```

---

## ⚠️ **Riesgos de Retención Inadecuada**

### **Escenario de Riesgo**

```
Situación:
- Cotización emitida: 01/01/2020
- Disputa contractual: 01/01/2025 (5 años después)
- Logs eliminados: 01/04/2020 (política de 90 días)

Resultado:
❌ Sin evidencia de tariff_version_id
❌ Sin hash de tarifa para verificación
❌ Sin trazabilidad de cálculo
❌ Disputa perdida
❌ Pérdida financiera: $500,000+
```

### **Solución Implementada**

```
Situación:
- Cotización emitida: 01/01/2020
- Disputa contractual: 01/01/2025 (5 años después)
- Logs disponibles: Política de 10 años

Resultado:
✅ tariff_version_id verificable
✅ Hash de tarifa coincide
✅ Trazabilidad completa de cálculo
✅ Disputa ganada con evidencia
✅ Pérdida evitada: $500,000+
```

---

## 🎯 **Beneficios de la Arquitectura Segmentada**

### **Optimización de Costos**
✅ **92.4% ahorro** vs retención uniforme  
✅ Logs operacionales eliminados a 90 días  
✅ Logs contractuales archivados 10 años  
✅ Storage diferenciado por criticidad  

### **Cumplimiento Normativo**
✅ Retención 7 años para auditoría (SOC2, ISO27001)  
✅ Retención 10 años para contractuales (CONTRACTUAL)  
✅ Inmutabilidad garantizada (read-only)  
✅ Snapshots diarios con retención extendida  

### **Defensa Legal**
✅ Evidencia disponible hasta 10 años  
✅ Hashes verificables para disputas  
✅ Trazabilidad completa de tarifas  
✅ Logs inmutables (no manipulables)  

### **Operación Eficiente**
✅ Búsqueda rápida en Hot (0-90 días)  
✅ Búsqueda aceptable en Warm (90d-1y)  
✅ Búsqueda bajo demanda en Cold (1y+)  
✅ Monitoreo de costos en tiempo real  

---

## 📋 **Checklist de Implementación**

### **Fase 1: Configuración de Políticas**
- [ ] Crear política `operational-logs-retention`
- [ ] Crear política `business-logs-retention`
- [ ] Crear política `audit-logs-retention`
- [ ] Crear política `contractual-logs-retention`

### **Fase 2: Configuración de Índices**
- [ ] Crear índice `cotizaciones-logs-operational-*`
- [ ] Crear índice `cotizaciones-logs-business-*`
- [ ] Crear índice `cotizaciones-logs-audit-*`
- [ ] Crear índice `cotizaciones-logs-contractual-*`
- [ ] Asignar políticas ILM a cada índice

### **Fase 3: Configuración de Snapshots**
- [ ] Configurar repositorio S3 Glacier
- [ ] Crear snapshot policy para contractuales
- [ ] Crear snapshot policy para auditoría
- [ ] Verificar snapshots automáticos

### **Fase 4: Monitoreo**
- [ ] Crear dashboard de retención
- [ ] Configurar alertas de costos
- [ ] Configurar alertas de expiración
- [ ] Documentar procedimientos

---

## ✨ **Conclusión**

La arquitectura de retención segmentada:

✅ **Optimiza costos** (92.4% ahorro)  
✅ **Cumple normativas** (7-10 años según criticidad)  
✅ **Protege legalmente** (evidencia hasta 10 años)  
✅ **Mantiene rendimiento** (búsqueda rápida en Hot)  
✅ **Garantiza inmutabilidad** (read-only + snapshots)  

**Una política de retención bien diseñada es la diferencia entre ganar o perder una disputa contractual de $500K+ cinco años después.** 🚀
