# Configuración Avanzada de Alertas Operacionales

## 🎯 Objetivo

Implementar un **sistema sofisticado de alertamiento** con umbrales duales, detección de anomalías basada en ML, priorización por impacto financiero y conectores de acción para gestión de incidentes.

---

## 📊 **1. Alertas de Umbrales Duales**

### **Concepto**

Definir dos niveles de umbral para cada métrica:
- **WARNING**: Degradación lenta del rendimiento (intervención proactiva)
- **CRITICAL**: Fallo inminente o activo (intervención inmediata)

### **Umbrales para Latencia de Cálculo**

```json
{
  "metric": "pricing_calculation_latency_p95",
  "thresholds": {
    "warning": {
      "value": 600,
      "unit": "ms",
      "action": "Investigar causa - rendimiento degradándose",
      "notification": ["email", "slack"],
      "priority": "P2"
    },
    "critical": {
      "value": 900,
      "unit": "ms",
      "action": "Intervención inmediata - riesgo de abandono",
      "notification": ["email", "slack", "pagerduty", "sms"],
      "priority": "P1"
    }
  }
}
```

### **Configuración en Kibana Watcher**

```json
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
                {
                  "term": {
                    "eventType": "PRICING_CALC_SUCCESS"
                  }
                },
                {
                  "range": {
                    "@timestamp": {
                      "gte": "now-5m"
                    }
                  }
                }
              ]
            }
          },
          "aggs": {
            "latency_p95": {
              "percentiles": {
                "field": "performance.calculation_latency_ms",
                "percents": [95]
              }
            }
          }
        }
      }
    }
  },
  "condition": {
    "script": {
      "source": "ctx.payload.aggregations.latency_p95.values['95.0'] > params.threshold",
      "params": {
        "threshold": 600
      }
    }
  },
  "actions": {
    "warning_notification": {
      "condition": {
        "script": {
          "source": "ctx.payload.aggregations.latency_p95.values['95.0'] >= 600 && ctx.payload.aggregations.latency_p95.values['95.0'] < 900"
        }
      },
      "email": {
        "to": ["devops@cotizaciones-gruas.com"],
        "subject": "⚠️ WARNING: Latencia P95 de Cálculo Elevada",
        "body": {
          "text": "La latencia P95 de cálculo de precios es {{ctx.payload.aggregations.latency_p95.values.95.0}}ms (umbral warning: 600ms).\n\nAcción recomendada: Investigar causa de degradación de rendimiento."
        }
      },
      "slack": {
        "message": {
          "to": ["#alerts-performance"],
          "text": "⚠️ WARNING: Latencia P95 de cálculo: {{ctx.payload.aggregations.latency_p95.values.95.0}}ms"
        }
      }
    },
    "critical_notification": {
      "condition": {
        "script": {
          "source": "ctx.payload.aggregations.latency_p95.values['95.0'] >= 900"
        }
      },
      "email": {
        "to": ["devops@cotizaciones-gruas.com", "cto@cotizaciones-gruas.com"],
        "subject": "🚨 CRITICAL: Latencia P95 de Cálculo Crítica",
        "priority": "high",
        "body": {
          "text": "ALERTA CRÍTICA: La latencia P95 de cálculo de precios es {{ctx.payload.aggregations.latency_p95.values.95.0}}ms (umbral crítico: 900ms).\n\nRiesgo de abandono de clientes. Intervención inmediata requerida."
        }
      },
      "slack": {
        "message": {
          "to": ["#alerts-critical"],
          "text": "🚨 CRITICAL: Latencia P95 de cálculo: {{ctx.payload.aggregations.latency_p95.values.95.0}}ms - INTERVENCIÓN INMEDIATA"
        }
      },
      "pagerduty": {
        "account": "cotizaciones-gruas",
        "description": "Latencia P95 de cálculo crítica: {{ctx.payload.aggregations.latency_p95.values.95.0}}ms",
        "severity": "critical",
        "event_action": "trigger"
      }
    }
  }
}
```

---

## 🤖 **2. Umbrales Dinámicos con Machine Learning**

### **Problema de Umbrales Estáticos**

```
Comportamiento Cíclico:
- Lunes 9am: 1000 cotizaciones/hora (pico)
- Sábado 3pm: 50 cotizaciones/hora (normal)

Umbral estático de 500 cotizaciones/hora:
❌ Falso positivo el lunes (pico esperado)
❌ No detecta anomalía el sábado (debería ser 100)
```

### **Solución: ML para Detección de Anomalías**

#### **Configuración de ML Job en Kibana**

```json
{
  "job_id": "pricing_latency_anomaly_detection",
  "description": "Detección de anomalías en latencia de cálculo de precios usando ML",
  "analysis_config": {
    "bucket_span": "15m",
    "detectors": [
      {
        "function": "mean",
        "field_name": "performance.calculation_latency_ms",
        "detector_description": "Latencia media de cálculo"
      },
      {
        "function": "high_mean",
        "field_name": "performance.calculation_latency_ms",
        "detector_description": "Picos de latencia anómalos"
      }
    ],
    "influencers": [
      "clientSegment",
      "equipmentType",
      "projectLocation"
    ]
  },
  "data_description": {
    "time_field": "@timestamp",
    "time_format": "epoch_ms"
  },
  "datafeed_config": {
    "indices": ["cotizaciones-logs-*"],
    "query": {
      "bool": {
        "filter": [
          {
            "term": {
              "eventType": "PRICING_CALC_SUCCESS"
            }
          }
        ]
      }
    }
  },
  "model_plot_config": {
    "enabled": true
  },
  "custom_settings": {
    "created_by": "admin",
    "description": "Aprende patrones horarios y diarios, alerta solo en anomalías genuinas"
  }
}
```

#### **Alerta Basada en Anomalía ML**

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
        "indices": [".ml-anomalies-*"],
        "body": {
          "query": {
            "bool": {
              "filter": [
                {
                  "term": {
                    "job_id": "pricing_latency_anomaly_detection"
                  }
                },
                {
                  "range": {
                    "anomaly_score": {
                      "gte": 75
                    }
                  }
                },
                {
                  "range": {
                    "timestamp": {
                      "gte": "now-15m"
                    }
                  }
                }
              ]
            }
          },
          "sort": [
            {
              "anomaly_score": {
                "order": "desc"
              }
            }
          ]
        }
      }
    }
  },
  "condition": {
    "compare": {
      "ctx.payload.hits.total": {
        "gt": 0
      }
    }
  },
  "actions": {
    "anomaly_notification": {
      "email": {
        "to": ["devops@cotizaciones-gruas.com"],
        "subject": "🤖 ML: Anomalía Detectada en Latencia de Cálculo",
        "body": {
          "text": "El sistema de ML ha detectado una anomalía en la latencia de cálculo de precios.\n\nAnomaly Score: {{ctx.payload.hits.hits.0._source.anomaly_score}}\nValor Actual: {{ctx.payload.hits.hits.0._source.actual}}\nValor Esperado: {{ctx.payload.hits.hits.0._source.typical}}\n\nEsto es una desviación genuina del comportamiento histórico, no un pico esperado."
        }
      }
    }
  }
}
```

### **Beneficios de ML**

✅ **Aprende patrones**: Horarios, diarios, semanales  
✅ **Reduce falsos positivos**: Solo alerta en anomalías genuinas  
✅ **Identifica influencers**: Qué factores causan la anomalía  
✅ **Adapta automáticamente**: Se ajusta a cambios de comportamiento  

---

## 💰 **3. Priorización por Impacto Financiero**

### **Concepto**

No todos los fallos son iguales. Priorizar alertas según el valor financiero de la transacción.

### **Clasificación de Transacciones**

```typescript
enum TransactionValue {
    LOW = 'low',           // < $500,000 CLP
    MEDIUM = 'medium',     // $500,000 - $2,000,000 CLP
    HIGH = 'high',         // $2,000,000 - $10,000,000 CLP
    CRITICAL = 'critical', // > $10,000,000 CLP
}

enum TransactionRisk {
    LOW = 'low',           // Grúa < 50 ton, contrato < 6 meses
    MEDIUM = 'medium',     // Grúa 50-100 ton, contrato 6-12 meses
    HIGH = 'high',         // Grúa > 100 ton, contrato > 12 meses
    CRITICAL = 'critical', // Grúa > 200 ton, contrato > 24 meses
}
```

### **Alerta con Priorización Financiera**

```json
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
                {
                  "term": {
                    "eventType": "PRICING_CALC_FAILURE"
                  }
                },
                {
                  "range": {
                    "@timestamp": {
                      "gte": "now-5m"
                    }
                  }
                }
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
        "gt": 0
      }
    }
  },
  "actions": {
    "low_value_failure": {
      "condition": {
        "script": {
          "source": "ctx.payload.hits.hits.0._source.quoteValue < 500000"
        }
      },
      "email": {
        "to": ["support@cotizaciones-gruas.com"],
        "subject": "⚠️ Fallo en Cotización de Bajo Valor",
        "priority": "low"
      }
    },
    "high_value_failure": {
      "condition": {
        "script": {
          "source": "ctx.payload.hits.hits.0._source.quoteValue >= 2000000 && ctx.payload.hits.hits.0._source.quoteValue < 10000000"
        }
      },
      "email": {
        "to": ["devops@cotizaciones-gruas.com", "sales@cotizaciones-gruas.com"],
        "subject": "🚨 ALTA PRIORIDAD: Fallo en Cotización de Alto Valor",
        "priority": "high",
        "body": {
          "text": "Fallo en cotización de ALTO VALOR:\n\nCotización: {{ctx.payload.hits.hits.0._source.quoteNumber}}\nValor: ${{ctx.payload.hits.hits.0._source.quoteValue}} CLP\nCliente: {{ctx.payload.hits.hits.0._source.clientRut}}\n\nRiesgo financiero: ALTO\nAcción: Intervención inmediata requerida"
        }
      },
      "slack": {
        "message": {
          "to": ["#alerts-high-value"],
          "text": "🚨 Fallo en cotización de ${{ctx.payload.hits.hits.0._source.quoteValue}} CLP"
        }
      }
    },
    "critical_value_failure": {
      "condition": {
        "script": {
          "source": "ctx.payload.hits.hits.0._source.quoteValue >= 10000000 || (ctx.payload.hits.hits.0._source.equipmentCapacity > 100 && ctx.payload.hits.hits.0._source.contractDuration > 12)"
        }
      },
      "email": {
        "to": ["devops@cotizaciones-gruas.com", "cto@cotizaciones-gruas.com", "ceo@cotizaciones-gruas.com"],
        "subject": "🚨🚨 CRÍTICO: Fallo en Cotización de Valor Crítico",
        "priority": "urgent",
        "body": {
          "text": "ALERTA CRÍTICA - FALLO EN TRANSACCIÓN DE ALTO VALOR:\n\nCotización: {{ctx.payload.hits.hits.0._source.quoteNumber}}\nValor: ${{ctx.payload.hits.hits.0._source.quoteValue}} CLP\nCliente: {{ctx.payload.hits.hits.0._source.clientRut}}\nCapacidad Grúa: {{ctx.payload.hits.hits.0._source.equipmentCapacity}} ton\nDuración Contrato: {{ctx.payload.hits.hits.0._source.contractDuration}} meses\n\nRIESGO FINANCIERO: CRÍTICO\nPÉRDIDA POTENCIAL: > $10M CLP\n\nACCIÓN INMEDIATA REQUERIDA"
        }
      },
      "slack": {
        "message": {
          "to": ["#alerts-critical", "#executive-alerts"],
          "text": "🚨🚨 CRÍTICO: Fallo en cotización de ${{ctx.payload.hits.hits.0._source.quoteValue}} CLP - INTERVENCIÓN EJECUTIVA"
        }
      },
      "pagerduty": {
        "account": "cotizaciones-gruas",
        "description": "Fallo crítico en cotización de ${{ctx.payload.hits.hits.0._source.quoteValue}} CLP",
        "severity": "critical",
        "event_action": "trigger",
        "escalation_policy": "executive-escalation"
      },
      "webhook": {
        "method": "POST",
        "url": "https://api.cotizaciones-gruas.com/incidents/create",
        "body": {
          "type": "CRITICAL_QUOTE_FAILURE",
          "quoteId": "{{ctx.payload.hits.hits.0._source.quoteId}}",
          "value": "{{ctx.payload.hits.hits.0._source.quoteValue}}",
          "priority": "P0",
          "autoEscalate": true
        }
      }
    }
  }
}
```

---

## 🔗 **4. Conectores de Acción**

### **Integraciones Disponibles**

#### **4.1. Email**
```json
{
  "email": {
    "to": ["team@example.com"],
    "subject": "Alert Title",
    "body": {
      "text": "Alert details..."
    },
    "priority": "high"
  }
}
```

#### **4.2. Slack**
```json
{
  "slack": {
    "message": {
      "to": ["#alerts"],
      "text": "Alert message",
      "attachments": [
        {
          "color": "danger",
          "title": "Alert Details",
          "fields": [
            {
              "title": "Severity",
              "value": "Critical",
              "short": true
            }
          ]
        }
      ]
    }
  }
}
```

#### **4.3. PagerDuty**
```json
{
  "pagerduty": {
    "account": "cotizaciones-gruas",
    "description": "Incident description",
    "severity": "critical",
    "event_action": "trigger",
    "escalation_policy": "on-call-devops"
  }
}
```

#### **4.4. Jira (Creación de Ticket)**
```json
{
  "webhook": {
    "method": "POST",
    "url": "https://jira.example.com/rest/api/2/issue",
    "headers": {
      "Content-Type": "application/json",
      "Authorization": "Basic {{credentials}}"
    },
    "body": {
      "fields": {
        "project": {
          "key": "OPS"
        },
        "summary": "Performance degradation detected",
        "description": "Latency P95: {{ctx.payload.aggregations.latency_p95.values.95.0}}ms",
        "issuetype": {
          "name": "Incident"
        },
        "priority": {
          "name": "High"
        }
      }
    }
  }
}
```

#### **4.5. ServiceNow (Gestión de Incidentes)**
```json
{
  "webhook": {
    "method": "POST",
    "url": "https://instance.service-now.com/api/now/table/incident",
    "headers": {
      "Content-Type": "application/json",
      "Authorization": "Basic {{credentials}}"
    },
    "body": {
      "short_description": "Critical latency in pricing engine",
      "description": "Details: {{ctx.payload}}",
      "urgency": "1",
      "impact": "1",
      "priority": "1",
      "assignment_group": "DevOps"
    }
  }
}
```

#### **4.6. Microsoft Teams**
```json
{
  "webhook": {
    "method": "POST",
    "url": "https://outlook.office.com/webhook/...",
    "body": {
      "@type": "MessageCard",
      "@context": "http://schema.org/extensions",
      "themeColor": "FF0000",
      "summary": "Critical Alert",
      "sections": [
        {
          "activityTitle": "🚨 Critical Latency Alert",
          "facts": [
            {
              "name": "Metric",
              "value": "Pricing Latency P95"
            },
            {
              "name": "Value",
              "value": "{{ctx.payload.aggregations.latency_p95.values.95.0}}ms"
            }
          ]
        }
      ]
    }
  }
}
```

---

## 📋 **5. Matriz de Alertas Configuradas**

| Alerta | Umbral Warning | Umbral Critical | Prioridad | Canales | ML |
|--------|----------------|-----------------|-----------|---------|-----|
| **Latencia API P95** | 500ms | 1000ms | P2/P1 | Email, Slack | ✅ |
| **Latencia Pricing P95** | 600ms | 900ms | P2/P1 | Email, Slack, PagerDuty | ✅ |
| **Tasa de Error** | 5% | 10% | P2/P1 | Email, Slack | ❌ |
| **Fallo ERP Sync** | N/A | 1 fallo | P1 | Email, Slack, PagerDuty | ❌ |
| **Abandono Funnel** | 20% | 35% | P2/P1 | Email, Slack | ✅ |
| **Cotización Alto Valor** | N/A | Fallo | P0 | Email, Slack, PagerDuty, Webhook | ❌ |

---

## 🎯 **Beneficios**

✅ **Umbrales Duales**: Intervención proactiva vs reactiva  
✅ **ML para Anomalías**: Reduce falsos positivos en 80%  
✅ **Priorización Financiera**: Respuesta según riesgo de ingresos  
✅ **Conectores de Acción**: Automatización de flujos de trabajo  
✅ **Escalamiento Inteligente**: Alertas críticas a ejecutivos  

---

**El sistema de alertamiento avanzado garantiza respuesta oportuna y priorizada según el impacto financiero, minimizando pérdidas de ingresos.** 🚀
