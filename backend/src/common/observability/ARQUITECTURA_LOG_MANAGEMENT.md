# Arquitectura de Log Management para Ecosistemas B2B

## 🎯 Objetivo

Implementar una plataforma centralizada de Log Management Analytics (LMA) / SIEM que satisfaga los requerimientos de escala de un ecosistema industrial B2B, incluyendo:

- ✅ Logs de aplicación de cotización
- ✅ Logs de sistemas operativos (Windows, Linux, MacOS)
- ✅ Logs de red y firewall
- ✅ Trazas de mensajería B2B (EDI, APIs)
- ✅ Logs de infraestructura DevOps (Docker, Kubernetes, Jenkins)

---

## 🏗️ **Arquitectura Multi-Fuente**

```
┌─────────────────────────────────────────────────────────────────┐
│                    FUENTES DE LOGS                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Aplicación   │  │ Infraestructura│ │ Sistema OS   │         │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤         │
│  │ • API Gateway│  │ • Docker     │  │ • Windows    │         │
│  │ • Pricing    │  │ • Kubernetes │  │ • Linux      │         │
│  │ • ERP Conn.  │  │ • NGINX      │  │ • MacOS      │         │
│  │ • Database   │  │ • Jenkins    │  │ • Syslog     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Red          │  │ Mensajería B2B│ │ DevOps       │         │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤         │
│  │ • Firewall   │  │ • EDI        │  │ • GitHub     │         │
│  │ • Load Bal.  │  │ • Message Q. │  │ • Docker Reg │         │
│  │ • VPN        │  │ • API Integ. │  │ • CI/CD      │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE INGESTA                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Filebeat     │  │ Fluentd      │  │ Logstash     │         │
│  │ (Elastic)    │  │ (CNCF)       │  │ (Elastic)    │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Datadog Agent│  │ Splunk Fwd   │  │ CloudWatch   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│              PLATAFORMA DE LOG MANAGEMENT                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────┐         │
│  │         ELK Stack (Recomendado)                  │         │
│  ├──────────────────────────────────────────────────┤         │
│  │ • Elasticsearch: Almacenamiento e indexación     │         │
│  │ • Logstash: Procesamiento y transformación       │         │
│  │ • Kibana: Visualización y análisis               │         │
│  └──────────────────────────────────────────────────┘         │
│                                                                 │
│  Alternativas:                                                 │
│  • Datadog APM                                                 │
│  • Splunk Enterprise                                           │
│  • New Relic Logs                                              │
│  • Grafana Loki + Prometheus                                   │
│  • AWS CloudWatch                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│              CAPACIDADES DE ANÁLISIS                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ✅ Búsqueda Full-Text (Elasticsearch Query DSL)               │
│  ✅ Correlación de Eventos (trace_id)                          │
│  ✅ Análisis Forense (reconstrucción de transacciones)         │
│  ✅ Alertas en Tiempo Real (Watcher/Alerting)                  │
│  ✅ Dashboards de Negocio (Kibana/Grafana)                     │
│  ✅ Compliance Reporting (GDPR, SOC 2, ISO 27001)              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 **Fuentes de Logs en Ecosistema B2B**

### **1. Aplicación de Cotización**
```typescript
LogSource.APPLICATION
LogSource.API_GATEWAY
LogSource.PRICING_ENGINE
LogSource.ERP_CONNECTOR
LogSource.DATABASE
```

**Volumen estimado**: 50-100 GB/mes  
**Formato**: JSON estructurado  
**Campos clave**: `trace_id`, `quote_id`, `tariff_version_id`, `client_rut`

---

### **2. Infraestructura DevOps**
```typescript
LogSource.DOCKER
LogSource.KUBERNETES
LogSource.JENKINS
LogSource.GITHUB_ACTIONS
LogSource.DOCKER_REGISTRY
```

**Volumen estimado**: 20-50 GB/mes  
**Formato**: JSON (Docker/K8s), texto plano (Jenkins)  
**Campos clave**: `container_id`, `pod_name`, `build_number`, `deployment_id`

---

### **3. Sistemas Operativos**
```typescript
LogSource.WINDOWS  // Event Viewer
LogSource.LINUX    // Syslog
LogSource.MACOS    // System Log
```

**Volumen estimado**: 10-30 GB/mes  
**Formato**: Syslog, Event Log  
**Campos clave**: `hostname`, `process_id`, `event_id`

---

### **4. Red y Seguridad**
```typescript
LogSource.NETWORK
LogSource.FIREWALL
LogSource.LOAD_BALANCER
```

**Volumen estimado**: 30-100 GB/mes  
**Formato**: Syslog, CEF (Common Event Format)  
**Campos clave**: `src_ip`, `dst_ip`, `port`, `protocol`, `action`

---

### **5. Mensajería B2B**
```typescript
LogSource.MESSAGE_QUEUE  // RabbitMQ, Kafka
LogSource.EDI            // Electronic Data Interchange
LogSource.API_INTEGRATION // Integraciones externas
```

**Volumen estimado**: 10-20 GB/mes  
**Formato**: JSON, XML, EDI X12  
**Campos clave**: `message_id`, `partner_id`, `transaction_type`

---

## 🔍 **Correlación de Eventos Multi-Fuente**

### **Escenario: Debugging de Cotización Fallida**

**Problema**: Cotización #12345 falló en producción

**Paso 1: Buscar por trace_id**
```json
GET /logs/_search
{
  "query": {
    "term": { "trace_id": "abc-123-def-456" }
  },
  "sort": [{ "@timestamp": "asc" }]
}
```

**Paso 2: Correlacionar eventos de múltiples fuentes**

```
trace_id: abc-123-def-456

┌─────────────────────────────────────────────────────┐
│ TIMELINE DE EVENTOS CORRELACIONADOS                │
├─────────────────────────────────────────────────────┤
│                                                     │
│ 08:00:00.000 │ API Gateway    │ Request recibido   │
│ 08:00:00.050 │ Application    │ Inicio cálculo     │
│ 08:00:00.100 │ Database       │ Query cliente      │
│ 08:00:00.150 │ Pricing Engine │ Cálculo tarifa     │
│ 08:00:00.200 │ ERP Connector  │ Sync tarifa        │
│ 08:00:00.500 │ ERP Connector  │ ❌ Timeout (300ms) │
│ 08:00:00.550 │ Application    │ ❌ Error 500       │
│ 08:00:00.600 │ API Gateway    │ Response 500       │
│                                                     │
│ FUENTES CORRELACIONADAS:                           │
│ • Application: 5 eventos                           │
│ • API Gateway: 2 eventos                           │
│ • Database: 3 eventos                              │
│ • Pricing Engine: 4 eventos                        │
│ • ERP Connector: 2 eventos (1 error)               │
│                                                     │
│ DIAGNÓSTICO:                                       │
│ ✅ Timeout en ERP Connector (300ms > 200ms SLA)    │
│ ✅ Causa raíz: Red lenta a ERP SAP                 │
│ ✅ Solución: Aumentar timeout o cache de tarifas   │
└─────────────────────────────────────────────────────┘
```

---

## 🎯 **Requisitos de Plataforma LMA/SIEM**

### **1. Escala**
- ✅ **Ingesta**: 100-500 GB/mes (picos de 1 TB/mes)
- ✅ **Retención**: 90 días hot, 1 año warm, 7 años cold
- ✅ **Búsqueda**: < 1 segundo para 90% de queries
- ✅ **Indexación**: < 5 segundos desde ingesta

### **2. Búsqueda**
- ✅ **Full-text search**: Elasticsearch Query DSL
- ✅ **Campos indexados**: `trace_id`, `quote_id`, `client_rut`, `tariff_version_id`
- ✅ **Filtros**: Por fecha, severidad, módulo, usuario
- ✅ **Agregaciones**: Count, avg, sum, percentiles

### **3. Correlación Forense**
- ✅ **Por trace_id**: Reconstruir transacción completa
- ✅ **Por quote_id**: Historial de cotización
- ✅ **Por client_rut**: Actividad de cliente
- ✅ **Por timestamp**: Eventos concurrentes

### **4. Alertas**
- ✅ **Tiempo real**: < 1 minuto desde evento
- ✅ **Canales**: Email, Slack, PagerDuty, SMS
- ✅ **Condiciones**: Threshold, anomalía, pattern matching
- ✅ **Escalamiento**: Niveles de severidad

### **5. Compliance**
- ✅ **Auditoría**: Logs inmutables
- ✅ **Retención**: Políticas configurables
- ✅ **Encriptación**: En tránsito y en reposo
- ✅ **Acceso**: RBAC (Role-Based Access Control)

---

## 🛠️ **Configuración de ELK Stack (Recomendado)**

### **Elasticsearch**
```yaml
# elasticsearch.yml
cluster.name: cotizaciones-gruas-logs
node.name: node-1
path.data: /var/lib/elasticsearch
path.logs: /var/log/elasticsearch

# Índices por día
index.number_of_shards: 3
index.number_of_replicas: 1

# Retención automática
xpack.monitoring.collection.enabled: true
```

### **Logstash**
```ruby
# logstash.conf
input {
  # Logs de aplicación (JSON)
  tcp {
    port => 5000
    codec => json
  }
  
  # Logs de Docker
  tcp {
    port => 5001
    codec => json_lines
  }
  
  # Logs de Syslog
  syslog {
    port => 5514
  }
}

filter {
  # Enriquecer con GeoIP
  if [client_ip] {
    geoip {
      source => "client_ip"
      target => "geoip"
    }
  }
  
  # Parsear user agent
  if [user_agent] {
    useragent {
      source => "user_agent"
      target => "user_agent_parsed"
    }
  }
}

output {
  elasticsearch {
    hosts => ["localhost:9200"]
    index => "cotizaciones-logs-%{+YYYY.MM.dd}"
  }
}
```

### **Kibana**
```yaml
# kibana.yml
server.port: 5601
server.host: "0.0.0.0"
elasticsearch.hosts: ["http://localhost:9200"]

# Dashboards predefinidos
xpack.reporting.enabled: true
xpack.security.enabled: true
```

---

## 🐳 **Soporte para Docker/Kubernetes**

### **Docker Logging Driver**
```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    image: cotizaciones-gruas:latest
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
        labels: "service,environment,version"
        env: "TRACE_ID,QUOTE_ID"
```

### **Kubernetes Logging**
```yaml
# fluentd-daemonset.yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: fluentd
  namespace: kube-system
spec:
  selector:
    matchLabels:
      name: fluentd
  template:
    metadata:
      labels:
        name: fluentd
    spec:
      containers:
      - name: fluentd
        image: fluent/fluentd-kubernetes-daemonset:v1-debian-elasticsearch
        env:
        - name: FLUENT_ELASTICSEARCH_HOST
          value: "elasticsearch.logging.svc.cluster.local"
        - name: FLUENT_ELASTICSEARCH_PORT
          value: "9200"
        volumeMounts:
        - name: varlog
          mountPath: /var/log
        - name: varlibdockercontainers
          mountPath: /var/lib/docker/containers
          readOnly: true
      volumes:
      - name: varlog
        hostPath:
          path: /var/log
      - name: varlibdockercontainers
        hostPath:
          path: /var/lib/docker/containers
```

---

## 📈 **Dashboards de Negocio**

### **Dashboard 1: Cotizaciones**
```
┌─────────────────────────────────────────────────────┐
│ COTIZACIONES - ÚLTIMAS 24 HORAS                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│ Total: 1,234 │ Exitosas: 1,150 │ Fallidas: 84     │
│                                                     │
│ Tasa de Éxito: 93.2%                               │
│ Tiempo Promedio: 234ms                             │
│                                                     │
│ [Gráfico de línea: Cotizaciones por hora]         │
│                                                     │
│ Top 5 Errores:                                     │
│ 1. ERP Timeout (45 ocurrencias)                    │
│ 2. Cliente sin crédito (20 ocurrencias)            │
│ 3. Tarifa no encontrada (12 ocurrencias)           │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### **Dashboard 2: Performance**
```
┌─────────────────────────────────────────────────────┐
│ PERFORMANCE - SLA MONITORING                        │
├─────────────────────────────────────────────────────┤
│                                                     │
│ API Gateway:      avg 50ms  │ p95 120ms │ p99 250ms│
│ Pricing Engine:   avg 80ms  │ p95 180ms │ p99 350ms│
│ Database:         avg 30ms  │ p95 80ms  │ p99 150ms│
│ ERP Connector:    avg 200ms │ p95 450ms │ p99 800ms│
│                                                     │
│ [Gráfico de heat map: Latencia por endpoint]      │
│                                                     │
│ ⚠️ Alertas Activas:                                │
│ • ERP Connector: p99 > 500ms SLA                   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🔐 **Seguridad y Compliance**

### **RBAC (Role-Based Access Control)**
```
Roles:
- Admin: Full access
- DevOps: Read/Write logs, dashboards
- Auditor: Read-only, compliance reports
- Developer: Read-only, own service logs
```

### **Retención de Logs**
```
Hot (SSD):  0-90 días    (búsqueda rápida)
Warm (HDD): 91-365 días  (búsqueda lenta)
Cold (S3):  1-7 años     (compliance, archivo)
```

### **Encriptación**
```
- TLS 1.3 en tránsito
- AES-256 en reposo
- Logs de auditoría inmutables
```

---

## 🎯 **Beneficios de Plataforma Centralizada**

✅ **Punto Único de Verdad**: Todos los logs en un solo lugar  
✅ **Correlación Forense**: Reconstruir transacciones completas  
✅ **Búsqueda Rápida**: < 1 segundo para 90% de queries  
✅ **Alertas en Tiempo Real**: Detectar problemas antes de impacto  
✅ **Compliance**: Cumplir con regulaciones (GDPR, SOC 2)  
✅ **Análisis de Negocio**: KPIs y métricas de cotizaciones  
✅ **Debugging Eficiente**: Identificar causa raíz rápidamente  

---

**La plataforma centralizada de log management es fundamental para garantizar la observabilidad completa de ecosistemas B2B críticos.** 🚀
