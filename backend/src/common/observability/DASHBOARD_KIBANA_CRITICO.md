# Dashboard Administrativo Crítico en Kibana

## 🎯 Objetivo

Configurar un **dashboard crítico de monitoreo** en Kibana que permita al administrador:

1. ✅ Monitorear logs en tiempo real
2. ✅ Identificar problemas a medida que ocurren
3. ✅ Correlacionar eventos por trace_id
4. ✅ Visualizar métricas operacionales clave
5. ✅ Diagnosticar causa raíz de fallos B2B

---

## 🏗️ **Arquitectura del Dashboard**

```
┌─────────────────────────────────────────────────────────┐
│              KIBANA DASHBOARD CRÍTICO                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────────────────────────────┐          │
│  │ 1. DISCOVER - Búsqueda y Análisis        │          │
│  ├──────────────────────────────────────────┤          │
│  │ • Búsqueda full-text                     │          │
│  │ • Filtros por trace_id, quote_id         │          │
│  │ • Timeline de eventos                    │          │
│  │ • Exportación de resultados              │          │
│  └──────────────────────────────────────────┘          │
│                                                         │
│  ┌──────────────────────────────────────────┐          │
│  │ 2. VISUALIZACIONES - Métricas Clave      │          │
│  ├──────────────────────────────────────────┤          │
│  │ • Tasa de error por tipo de grúa         │          │
│  │ • Latencia media de cálculo              │          │
│  │ • Volumen de cotizaciones por hora       │          │
│  │ • Top errores de integración ERP         │          │
│  └──────────────────────────────────────────┘          │
│                                                         │
│  ┌──────────────────────────────────────────┐          │
│  │ 3. CORRELACIÓN - Análisis Forense        │          │
│  ├──────────────────────────────────────────┤          │
│  │ • Correlación por trace_id               │          │
│  │ • Timeline multi-fuente                  │          │
│  │ • Diagnóstico de causa raíz              │          │
│  │ • Reconstrucción de transacciones        │          │
│  └──────────────────────────────────────────┘          │
│                                                         │
│  ┌──────────────────────────────────────────┐          │
│  │ 4. ALERTAS - Monitoreo Proactivo         │          │
│  ├──────────────────────────────────────────┤          │
│  │ • Alertas de errores críticos            │          │
│  │ • Threshold de latencia                  │          │
│  │ • Anomalías de volumen                   │          │
│  │ • Fallos de integración ERP              │          │
│  └──────────────────────────────────────────┘          │
│                                                         │
│  ┌──────────────────────────────────────────┐          │
│  │ 5. SEGURIDAD - RBAC y Auditoría          │          │
│  ├──────────────────────────────────────────┤          │
│  │ • Control de acceso por roles            │          │
│  │ • Auditoría de acciones                  │          │
│  │ • Gestión de ciclo de vida de datos      │          │
│  └──────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 **1. DISCOVER - Búsqueda y Análisis**

### **Configuración de Index Pattern**

```json
// Crear index pattern en Kibana
// Management → Stack Management → Index Patterns → Create

{
  "title": "cotizaciones-logs-*",
  "timeFieldName": "@timestamp",
  "fields": [
    "traceId",
    "spanId",
    "severity",
    "eventType",
    "quoteId",
    "quoteNumber",
    "clientRut",
    "tariffVersionId",
    "durationMs",
    "httpMethod",
    "httpPath",
    "httpStatusCode",
    "message",
    "error.message",
    "module"
  ]
}
```

### **Búsquedas Comunes**

#### **1. Buscar por trace_id (Correlación Completa)**
```
Kibana Query Language (KQL):
traceId: "abc-123-def-456"

Resultado: Todos los eventos de una transacción específica
```

#### **2. Buscar errores de cotización**
```
KQL:
eventType: "QUOTE_CALC_FAILURE" AND severity: "error"

Resultado: Todos los fallos en cálculo de cotizaciones
```

#### **3. Buscar timeouts de ERP**
```
KQL:
eventType: "INTEGRATION_TIMEOUT" AND module: "erp-connector"

Resultado: Todos los timeouts en integración con ERP
```

#### **4. Buscar cotizaciones de un cliente específico**
```
KQL:
clientRut: "76.123.456-7" AND eventType: QUOTE_*

Resultado: Todas las cotizaciones de un cliente
```

#### **5. Buscar operaciones lentas (> 1000ms)**
```
KQL:
durationMs > 1000 AND severity: "warning"

Resultado: Operaciones que exceden SLA
```

### **Filtros Guardados**

```json
// Filtros predefinidos para uso rápido
{
  "filters": [
    {
      "name": "Errores Críticos",
      "query": "severity: (critical OR emergency OR alert)"
    },
    {
      "name": "Fallos de Cotización",
      "query": "eventType: QUOTE_CALC_FAILURE"
    },
    {
      "name": "Timeouts ERP",
      "query": "eventType: INTEGRATION_TIMEOUT AND module: erp-connector"
    },
    {
      "name": "Operaciones Lentas",
      "query": "durationMs > 1000"
    },
    {
      "name": "Última Hora",
      "query": "@timestamp >= now-1h"
    }
  ]
}
```

---

## 📈 **2. VISUALIZACIONES - Métricas Clave**

### **Dashboard: Cotizaciones - Monitoreo Operacional**

#### **Visualización 1: Tasa de Éxito de Cotizaciones**

```json
// Metric Visualization
{
  "title": "Tasa de Éxito de Cotizaciones",
  "type": "metric",
  "query": {
    "bool": {
      "filter": [
        { "term": { "eventType": "QUOTE_CALC_SUCCESS" } },
        { "range": { "@timestamp": { "gte": "now-24h" } } }
      ]
    }
  },
  "aggregations": {
    "total": {
      "value_count": { "field": "quoteId" }
    },
    "success_rate": {
      "bucket_script": {
        "buckets_path": {
          "success": "success_count",
          "total": "total_count"
        },
        "script": "params.success / params.total * 100"
      }
    }
  },
  "display": {
    "value": "93.2%",
    "label": "Tasa de Éxito (24h)",
    "color": "green"
  }
}
```

#### **Visualización 2: Latencia Media de Cálculo**

```json
// Line Chart
{
  "title": "Latencia Media de Cálculo de Cotizaciones",
  "type": "line",
  "query": {
    "bool": {
      "filter": [
        { "term": { "eventType": "QUOTE_CALC_SUCCESS" } }
      ]
    }
  },
  "x_axis": {
    "field": "@timestamp",
    "interval": "1h"
  },
  "y_axis": {
    "aggregation": "avg",
    "field": "durationMs"
  },
  "thresholds": [
    { "value": 500, "color": "green", "label": "SLA OK" },
    { "value": 1000, "color": "orange", "label": "SLA Warning" },
    { "value": 2000, "color": "red", "label": "SLA Critical" }
  ]
}
```

#### **Visualización 3: Volumen de Cotizaciones por Hora**

```json
// Bar Chart
{
  "title": "Volumen de Cotizaciones por Hora",
  "type": "vertical_bar",
  "query": {
    "bool": {
      "filter": [
        { "term": { "eventType": "QUOTE_CREATED" } },
        { "range": { "@timestamp": { "gte": "now-24h" } } }
      ]
    }
  },
  "x_axis": {
    "field": "@timestamp",
    "interval": "1h"
  },
  "y_axis": {
    "aggregation": "count"
  },
  "breakdown": {
    "field": "quoteStatus",
    "colors": {
      "borrador": "blue",
      "enviada": "green",
      "aprobada": "darkgreen",
      "rechazada": "red"
    }
  }
}
```

#### **Visualización 4: Top 5 Errores de Integración**

```json
// Pie Chart
{
  "title": "Top 5 Errores de Integración ERP",
  "type": "pie",
  "query": {
    "bool": {
      "filter": [
        { "term": { "module": "erp-connector" } },
        { "term": { "severity": "error" } },
        { "range": { "@timestamp": { "gte": "now-7d" } } }
      ]
    }
  },
  "aggregations": {
    "top_errors": {
      "terms": {
        "field": "error.message.keyword",
        "size": 5
      }
    }
  },
  "display": {
    "labels": true,
    "percentages": true
  }
}
```

#### **Visualización 5: Tasa de Error por Tipo de Grúa**

```json
// Data Table
{
  "title": "Tasa de Error por Tipo de Grúa",
  "type": "data_table",
  "query": {
    "bool": {
      "filter": [
        { "exists": { "field": "equipmentType" } },
        { "range": { "@timestamp": { "gte": "now-30d" } } }
      ]
    }
  },
  "columns": [
    {
      "field": "equipmentType",
      "label": "Tipo de Grúa"
    },
    {
      "aggregation": "count",
      "filter": { "term": { "eventType": "QUOTE_CALC_SUCCESS" } },
      "label": "Total Cotizaciones"
    },
    {
      "aggregation": "count",
      "filter": { "term": { "eventType": "QUOTE_CALC_FAILURE" } },
      "label": "Errores"
    },
    {
      "script": "doc['errors'].value / doc['total'].value * 100",
      "label": "Tasa de Error (%)"
    }
  ],
  "sort": {
    "field": "error_rate",
    "order": "desc"
  }
}
```

#### **Visualización 6: Heat Map de Latencia por Endpoint**

```json
// Heat Map
{
  "title": "Latencia por Endpoint (Heat Map)",
  "type": "heatmap",
  "query": {
    "bool": {
      "filter": [
        { "exists": { "field": "httpPath" } },
        { "exists": { "field": "durationMs" } }
      ]
    }
  },
  "x_axis": {
    "field": "@timestamp",
    "interval": "1h"
  },
  "y_axis": {
    "field": "httpPath.keyword"
  },
  "value": {
    "aggregation": "avg",
    "field": "durationMs"
  },
  "color_scale": {
    "min": 0,
    "max": 2000,
    "colors": ["green", "yellow", "orange", "red"]
  }
}
```

---

## 🔍 **3. CORRELACIÓN - Análisis Forense**

### **Caso de Uso: Error 500 en API Gateway**

**Problema:** Error 500 en cotización #12345

**Paso 1: Buscar por trace_id**

```
KQL en Discover:
traceId: "abc-123-def-456"

Ordenar por: @timestamp (ascendente)
```

**Paso 2: Crear Timeline de Eventos**

```json
// Visualization: Timeline
{
  "title": "Timeline de Eventos - trace_id: abc-123-def-456",
  "type": "timeline",
  "events": [
    {
      "timestamp": "2025-12-19T08:00:00.000Z",
      "source": "API Gateway",
      "event": "Request recibido",
      "severity": "info",
      "details": {
        "method": "POST",
        "path": "/api/cotizaciones",
        "clientIp": "192.168.1.100"
      }
    },
    {
      "timestamp": "2025-12-19T08:00:00.050Z",
      "source": "Application",
      "event": "Inicio cálculo de cotización",
      "severity": "info",
      "details": {
        "quoteId": 12345,
        "clientRut": "76.123.456-7"
      }
    },
    {
      "timestamp": "2025-12-19T08:00:00.100Z",
      "source": "Database",
      "event": "Query cliente ejecutada",
      "severity": "debug",
      "details": {
        "duration": 45,
        "table": "clientes"
      }
    },
    {
      "timestamp": "2025-12-19T08:00:00.150Z",
      "source": "Pricing Engine",
      "event": "Cálculo de tarifa iniciado",
      "severity": "info",
      "details": {
        "tariffVersionId": 3,
        "equipmentType": "grua-torre"
      }
    },
    {
      "timestamp": "2025-12-19T08:00:00.200Z",
      "source": "ERP Connector",
      "event": "Sincronización de tarifa solicitada",
      "severity": "info",
      "details": {
        "erpSystem": "SAP",
        "operation": "GET_TARIFF"
      }
    },
    {
      "timestamp": "2025-12-19T08:00:00.500Z",
      "source": "ERP Connector",
      "event": "❌ Timeout en conexión con ERP",
      "severity": "error",
      "details": {
        "duration": 300,
        "threshold": 200,
        "error": "Connection timeout after 300ms"
      }
    },
    {
      "timestamp": "2025-12-19T08:00:00.550Z",
      "source": "Application",
      "event": "❌ Error en cálculo de cotización",
      "severity": "error",
      "details": {
        "error": "Failed to sync tariff from ERP",
        "quoteId": 12345
      }
    },
    {
      "timestamp": "2025-12-19T08:00:00.600Z",
      "source": "API Gateway",
      "event": "Response 500 enviada",
      "severity": "error",
      "details": {
        "statusCode": 500,
        "duration": 600
      }
    }
  ],
  "analysis": {
    "root_cause": "Timeout en ERP Connector (300ms > 200ms SLA)",
    "affected_systems": ["ERP Connector", "Pricing Engine", "Application", "API Gateway"],
    "recommendation": "Aumentar timeout de ERP a 500ms o implementar cache de tarifas"
  }
}
```

**Paso 3: Dashboard de Correlación**

```json
// Dashboard: Análisis Forense de Error 500
{
  "title": "Análisis Forense - Error 500 en Cotización #12345",
  "panels": [
    {
      "title": "Timeline de Eventos",
      "type": "timeline",
      "query": "traceId: abc-123-def-456"
    },
    {
      "title": "Sistemas Afectados",
      "type": "tag_cloud",
      "field": "module"
    },
    {
      "title": "Distribución de Severidad",
      "type": "pie",
      "field": "severity"
    },
    {
      "title": "Duración por Operación",
      "type": "bar",
      "field": "durationMs",
      "breakdown": "module"
    },
    {
      "title": "Logs Completos",
      "type": "data_table",
      "columns": ["@timestamp", "module", "message", "severity", "durationMs"]
    }
  ]
}
```

---

## 🚨 **4. ALERTAS - Monitoreo Proactivo**

### **Configuración de Alertas en Kibana**

#### **Alerta 1: Errores Críticos de Cotización**

```json
// Watcher Alert
{
  "trigger": {
    "schedule": {
      "interval": "1m"
    }
  },
  "input": {
    "search": {
      "request": {
        "indices": ["cotizaciones-logs-*"],
        "body": {
          "query": {
            "bool": {
              "filter": [
                { "term": { "eventType": "QUOTE_CALC_FAILURE" } },
                { "term": { "severity": "critical" } },
                { "range": { "@timestamp": { "gte": "now-5m" } } }
              ]
            }
          }
        }
      }
    }
  },
  "condition": {
    "compare": {
      "ctx.payload.hits.total": {
        "gt": 5
      }
    }
  },
  "actions": {
    "send_email": {
      "email": {
        "to": "admin@cotizaciones-gruas.com",
        "subject": "🚨 Alerta Crítica: Múltiples Fallos en Cotizaciones",
        "body": "Se han detectado {{ctx.payload.hits.total}} fallos críticos en los últimos 5 minutos.\n\nRevisar dashboard: http://kibana:5601/app/dashboards/cotizaciones"
      }
    },
    "send_slack": {
      "webhook": {
        "url": "https://hooks.slack.com/services/YOUR/WEBHOOK/URL",
        "body": {
          "text": "🚨 Alerta Crítica: {{ctx.payload.hits.total}} fallos en cotizaciones"
        }
      }
    }
  }
}
```

#### **Alerta 2: Latencia Excede SLA**

```json
{
  "trigger": {
    "schedule": {
      "interval": "5m"
    }
  },
  "input": {
    "search": {
      "request": {
        "indices": ["cotizaciones-logs-*"],
        "body": {
          "query": {
            "bool": {
              "filter": [
                { "term": { "eventType": "QUOTE_CALC_SUCCESS" } },
                { "range": { "@timestamp": { "gte": "now-15m" } } }
              ]
            }
          },
          "aggs": {
            "avg_duration": {
              "avg": { "field": "durationMs" }
            }
          }
        }
      }
    }
  },
  "condition": {
    "compare": {
      "ctx.payload.aggregations.avg_duration.value": {
        "gt": 1000
      }
    }
  },
  "actions": {
    "send_email": {
      "email": {
        "to": "devops@cotizaciones-gruas.com",
        "subject": "⚠️ Alerta: Latencia Excede SLA",
        "body": "La latencia media de cálculo es {{ctx.payload.aggregations.avg_duration.value}}ms (SLA: 1000ms)"
      }
    }
  }
}
```

#### **Alerta 3: Fallos de Integración ERP**

```json
{
  "trigger": {
    "schedule": {
      "interval": "2m"
    }
  },
  "input": {
    "search": {
      "request": {
        "indices": ["cotizaciones-logs-*"],
        "body": {
          "query": {
            "bool": {
              "filter": [
                { "term": { "module": "erp-connector" } },
                { "terms": { "eventType": ["INTEGRATION_TIMEOUT", "INTEGRATION_FAILURE"] } },
                { "range": { "@timestamp": { "gte": "now-10m" } } }
              ]
            }
          }
        }
      }
    }
  },
  "condition": {
    "compare": {
      "ctx.payload.hits.total": {
        "gt": 3
      }
    }
  },
  "actions": {
    "send_pagerduty": {
      "pagerduty": {
        "account": "cotizaciones-gruas",
        "description": "Múltiples fallos en integración con ERP SAP",
        "severity": "critical"
      }
    }
  }
}
```

---

## 🔐 **5. SEGURIDAD - RBAC y Auditoría**

### **Configuración de Roles**

```json
// Roles en Kibana
{
  "roles": [
    {
      "name": "admin",
      "cluster": ["all"],
      "indices": [
        {
          "names": ["*"],
          "privileges": ["all"]
        }
      ],
      "applications": [
        {
          "application": "kibana-.kibana",
          "privileges": ["all"],
          "resources": ["*"]
        }
      ]
    },
    {
      "name": "devops",
      "cluster": ["monitor"],
      "indices": [
        {
          "names": ["cotizaciones-logs-*", "cotizaciones-alerts-*"],
          "privileges": ["read", "view_index_metadata"]
        }
      ],
      "applications": [
        {
          "application": "kibana-.kibana",
          "privileges": ["read"],
          "resources": ["*"]
        }
      ]
    },
    {
      "name": "auditor",
      "cluster": [],
      "indices": [
        {
          "names": ["cotizaciones-audit-*"],
          "privileges": ["read"]
        }
      ],
      "applications": [
        {
          "application": "kibana-.kibana",
          "privileges": ["read"],
          "resources": ["dashboard/cotizaciones-audit"]
        }
      ]
    },
    {
      "name": "developer",
      "cluster": [],
      "indices": [
        {
          "names": ["cotizaciones-logs-*"],
          "privileges": ["read"],
          "query": {
            "term": { "module": "{{user.metadata.module}}" }
          }
        }
      ]
    }
  ]
}
```

### **Gestión de Ciclo de Vida de Datos (ILM)**

```json
// Index Lifecycle Management Policy
{
  "policy": {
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
          "shrink": {
            "number_of_shards": 1
          },
          "set_priority": {
            "priority": 50
          }
        }
      },
      "cold": {
        "min_age": "90d",
        "actions": {
          "allocate": {
            "number_of_replicas": 0
          },
          "freeze": {},
          "set_priority": {
            "priority": 0
          }
        }
      },
      "delete": {
        "min_age": "365d",
        "actions": {
          "delete": {}
        }
      }
    }
  }
}
```

### **Auditoría de Acciones**

```json
// Configuración de Audit Logging
{
  "xpack.security.audit.enabled": true,
  "xpack.security.audit.outputs": ["index", "logfile"],
  "xpack.security.audit.index.events.include": [
    "access_granted",
    "access_denied",
    "authentication_success",
    "authentication_failed",
    "connection_granted",
    "connection_denied"
  ],
  "xpack.security.audit.index.settings": {
    "index": {
      "number_of_shards": 1,
      "number_of_replicas": 1
    }
  }
}
```

---

## 📚 **Guía de Uso para Administradores**

### **Flujo de Trabajo Diario**

**1. Monitoreo Matutino (8:00 AM)**
```
1. Abrir dashboard "Cotizaciones - Resumen Diario"
2. Verificar tasa de éxito (debe ser > 95%)
3. Revisar alertas de la noche
4. Verificar latencia media (debe ser < 500ms)
```

**2. Investigación de Incidentes**
```
1. Recibir alerta de error crítico
2. Ir a Discover
3. Buscar por trace_id del error
4. Analizar timeline de eventos
5. Identificar causa raíz
6. Documentar en ticket
```

**3. Análisis Semanal (Viernes 5:00 PM)**
```
1. Abrir dashboard "Cotizaciones - Análisis Semanal"
2. Revisar tendencias de volumen
3. Identificar patrones de errores
4. Generar reporte para management
5. Planificar optimizaciones
```

---

## ✨ **Conclusión**

El dashboard de Kibana proporciona:

✅ **Monitoreo en tiempo real** de logs  
✅ **Visualizaciones interactivas** de métricas clave  
✅ **Correlación forense** por trace_id  
✅ **Alertas proactivas** de problemas  
✅ **RBAC** para control de acceso  
✅ **Auditoría** de acciones  
✅ **ILM** para gestión de datos  

**El dashboard es el centro de mando del administrador para garantizar la operación estable del sistema de cotizaciones B2B.** 🚀
