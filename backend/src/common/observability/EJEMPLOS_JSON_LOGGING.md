# Ejemplos de Uso: Logging Estructurado JSON para Cotizaciones B2B

## 📋 Estructura Mínima Obligatoria

Cada log debe incluir estos campos obligatorios:

```json
{
  "timestamp": "2025-12-19T08:14:45.123-03:00",
  "service": "cotizaciones-gruas-backend",
  "severity": "info",
  "trace_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "event_type": "QUOTE_CALC_REQUEST",
  "message": "Solicitud de cálculo de cotización recibida"
}
```

---

## 🎯 Ejemplos por Tipo de Evento

### 1. **QUOTE_CALC_REQUEST** - Solicitud de Cálculo de Cotización

```typescript
import { Injectable } from '@nestjs/common';
import { JsonLogFormatter } from '../common/observability/json-log-formatter';
import { QuoteEventType } from '../common/observability/business-events';
import { LogLevel } from '../common/observability';

@Injectable()
export class CotizacionesService {
    constructor(
        private readonly jsonFormatter: JsonLogFormatter,
    ) {}

    async calcularCotizacion(data: CreateCotizacionDto) {
        const startTime = Date.now();
        
        // Log de inicio de cálculo
        const logJson = this.jsonFormatter.formatQuoteLog(
            QuoteEventType.QUOTE_CALC_REQUEST,
            LogLevel.INFO,
            'Solicitud de cálculo de cotización recibida',
            {
                quoteId: 0, // Aún no existe
                clientId: data.cliente_id,
                tariffVersionId: data.tariff_version_id,
            },
            {
                equipment_id: data.equipo_id,
                business_data: {
                    dias_alquiler: data.dias_alquiler,
                    ubicacion: data.ubicacion,
                }
            }
        );
        
        console.log(logJson);
        // Salida JSON estructurada:
        // {
        //   "timestamp": "2025-12-19T08:14:45.123-03:00",
        //   "service": "cotizaciones-gruas-backend",
        //   "severity": "info",
        //   "trace_id": "abc-123-def-456",
        //   "span_id": "span-001",
        //   "event_type": "QUOTE_CALC_REQUEST",
        //   "message": "Solicitud de cálculo de cotización recibida",
        //   "user_id": 5,
        //   "user_name": "Juan Pérez",
        //   "user_role": "comercial",
        //   "ip_address": "192.168.1.100",
        //   "client_id": 67,
        //   "equipment_id": 12,
        //   "tariff_version_id": 3,
        //   "business_data": {
        //     "dias_alquiler": 30,
        //     "ubicacion": "Santiago Centro"
        //   }
        // }

        try {
            const resultado = await this.performCalculation(data);
            const duration = Date.now() - startTime;

            // Log de éxito
            const successLog = this.jsonFormatter.formatQuoteLog(
                QuoteEventType.QUOTE_CALC_SUCCESS,
                LogLevel.NOTICE,
                'Cálculo de cotización exitoso',
                {
                    quoteId: resultado.id,
                    quoteNumber: resultado.numero_cotizacion,
                    amount: resultado.monto_total,
                    currency: 'CLP',
                    clientId: data.cliente_id,
                    tariffVersionId: data.tariff_version_id,
                },
                {
                    duration_ms: duration,
                    metrics: {
                        cpu_usage: process.cpuUsage().user / 1000000,
                        memory_usage_mb: process.memoryUsage().heapUsed / 1024 / 1024,
                    }
                }
            );
            
            console.log(successLog);

            return resultado;
        } catch (error) {
            const duration = Date.now() - startTime;

            // Log de error
            const errorLog = this.jsonFormatter.formatErrorLog(
                QuoteEventType.QUOTE_CALC_FAILURE,
                'Error al calcular cotización',
                error,
                {
                    client_id: data.cliente_id,
                    tariff_version_id: data.tariff_version_id,
                    duration_ms: duration,
                }
            );
            
            console.log(errorLog);
            throw error;
        }
    }
}
```

**Salida JSON de error:**
```json
{
  "timestamp": "2025-12-19T08:14:46.789-03:00",
  "service": "cotizaciones-gruas-backend",
  "severity": "error",
  "trace_id": "abc-123-def-456",
  "span_id": "span-001",
  "event_type": "QUOTE_CALC_FAILURE",
  "message": "Error al calcular cotización",
  "user_id": 5,
  "client_id": 67,
  "tariff_version_id": 3,
  "duration_ms": 234,
  "error_name": "ValidationError",
  "error_message": "Cliente no tiene crédito disponible",
  "error_code": "CREDIT_DENIED",
  "error_stack": "ValidationError: Cliente no tiene crédito disponible\n    at..."
}
```

---

### 2. **TARIFF_SYNC_FAILURE** - Fallo en Sincronización de Tarifa

```typescript
async sincronizarTarifas() {
    const startTime = Date.now();
    
    try {
        const tarifas = await this.externalTariffService.fetchTarifas();
        const duration = Date.now() - startTime;

        const successLog = this.jsonFormatter.formatTariffLog(
            TariffEventType.TARIFF_SYNC_SUCCESS,
            LogLevel.NOTICE,
            `Sincronización de tarifas exitosa: ${tarifas.length} tarifas actualizadas`,
            {
                tariffVersionId: tarifas[0].version_id,
                tariffCode: 'LTL-2025',
                effectiveDate: '2025-01-01',
            },
            {
                duration_ms: duration,
                business_data: {
                    tarifas_sincronizadas: tarifas.length,
                    ultima_sincronizacion: new Date().toISOString(),
                }
            }
        );
        
        console.log(successLog);
    } catch (error) {
        const duration = Date.now() - startTime;

        const errorLog = this.jsonFormatter.formatTariffLog(
            TariffEventType.TARIFF_SYNC_FAILURE,
            LogLevel.CRITICAL,
            'Fallo crítico en sincronización de tarifas',
            {
                tariffVersionId: 0,
                tariffCode: 'LTL-2025',
            },
            {
                duration_ms: duration,
                error_name: error.name,
                error_message: error.message,
                error_code: 'SYNC_TIMEOUT',
                business_data: {
                    sistema_externo: 'ERP-SAP',
                    ultimo_intento: new Date().toISOString(),
                }
            }
        );
        
        console.log(errorLog);
        
        // ALERTA CRÍTICA: Sistema sin tarifas actualizadas
        // Esto debe disparar notificación inmediata al equipo técnico
    }
}
```

**Salida JSON:**
```json
{
  "timestamp": "2025-12-19T08:15:00.000-03:00",
  "service": "cotizaciones-gruas-backend",
  "severity": "critical",
  "trace_id": "xyz-789-abc-123",
  "event_type": "TARIFF_SYNC_FAILURE",
  "message": "Fallo crítico en sincronización de tarifas",
  "tariff_version_id": 0,
  "tariff_code": "LTL-2025",
  "duration_ms": 5000,
  "error_name": "TimeoutError",
  "error_message": "Timeout al conectar con ERP-SAP",
  "error_code": "SYNC_TIMEOUT",
  "business_data": {
    "sistema_externo": "ERP-SAP",
    "ultimo_intento": "2025-12-19T08:15:00.000-03:00"
  }
}
```

---

### 3. **QUOTE_CREATED** - Cotización Creada Exitosamente

```typescript
async crearCotizacion(data: CreateCotizacionDto) {
    const cotizacion = await this.repository.save(data);

    const log = this.jsonFormatter.formatQuoteLog(
        QuoteEventType.QUOTE_CREATED,
        LogLevel.NOTICE,
        'Cotización creada exitosamente',
        {
            quoteId: cotizacion.id,
            quoteNumber: cotizacion.numero_cotizacion,
            version: 1,
            status: 'borrador',
            amount: cotizacion.monto_total,
            currency: 'CLP',
            clientId: cotizacion.cliente_id,
            tariffVersionId: cotizacion.tariff_version_id,
        },
        {
            equipment_id: cotizacion.equipo_id,
            client_rut: cotizacion.cliente?.rut,
            client_name: cotizacion.cliente?.nombre,
            business_data: {
                dias_alquiler: cotizacion.dias_alquiler,
                ubicacion: cotizacion.ubicacion,
                requiere_operador: cotizacion.requiere_operador,
            }
        }
    );

    console.log(log);
}
```

**Salida JSON:**
```json
{
  "timestamp": "2025-12-19T08:16:00.000-03:00",
  "service": "cotizaciones-gruas-backend",
  "severity": "notice",
  "trace_id": "def-456-ghi-789",
  "event_type": "QUOTE_CREATED",
  "message": "Cotización creada exitosamente",
  "user_id": 5,
  "user_name": "Juan Pérez",
  "user_role": "comercial",
  "ip_address": "192.168.1.100",
  "quote_id": 12345,
  "quote_number": "COT-2025-00123",
  "quote_version": 1,
  "quote_status": "borrador",
  "quote_amount": 1500000.50,
  "quote_currency": "CLP",
  "client_id": 67,
  "client_rut": "76.123.456-7",
  "client_name": "ABC Construcciones S.A.",
  "equipment_id": 12,
  "tariff_version_id": 3,
  "business_data": {
    "dias_alquiler": 30,
    "ubicacion": "Santiago Centro",
    "requiere_operador": true
  }
}
```

---

### 4. **CLIENT_CREDIT_CHECK** - Verificación de Crédito

```typescript
async verificarCreditoCliente(clienteId: number, montoSolicitado: number) {
    const cliente = await this.clientesService.findOne(clienteId);
    const creditoDisponible = cliente.limite_credito - cliente.credito_utilizado;

    const aprobado = creditoDisponible >= montoSolicitado;
    const eventType = aprobado 
        ? ClientEventType.CLIENT_CREDIT_APPROVED 
        : ClientEventType.CLIENT_CREDIT_DENIED;

    const log = this.jsonFormatter.formatClientLog(
        eventType,
        aprobado ? LogLevel.INFO : LogLevel.WARNING,
        aprobado 
            ? 'Crédito aprobado para cotización'
            : 'Crédito insuficiente para cotización',
        {
            clientId: cliente.id,
            clientRut: cliente.rut,
            clientName: cliente.nombre,
        },
        {
            business_data: {
                monto_solicitado: montoSolicitado,
                credito_disponible: creditoDisponible,
                limite_credito: cliente.limite_credito,
                credito_utilizado: cliente.credito_utilizado,
                aprobado: aprobado,
            }
        }
    );

    console.log(log);
    return aprobado;
}
```

---

## 🔍 Búsquedas Eficientes (Sin Regex)

### Ejemplo 1: Buscar todos los logs de una cotización específica

```sql
-- Búsqueda directa por quote_id (indexado)
SELECT * FROM activity_logs 
WHERE quote_id = 12345 
ORDER BY fecha DESC;

-- Sin necesidad de regex como:
-- WHERE detalles LIKE '%cotización 12345%'  ❌ LENTO
```

### Ejemplo 2: Buscar todos los fallos de sincronización de tarifas

```sql
-- Búsqueda directa por event_type (indexado)
SELECT * FROM activity_logs 
WHERE event_type = 'TARIFF_SYNC_FAILURE' 
AND fecha >= DATE_SUB(NOW(), INTERVAL 7 DAY)
ORDER BY fecha DESC;
```

### Ejemplo 3: Buscar todas las cotizaciones de un cliente

```sql
-- Búsqueda directa por client_rut (indexado)
SELECT * FROM activity_logs 
WHERE client_rut = '76.123.456-7' 
AND event_type LIKE 'QUOTE_%'
ORDER BY fecha DESC;
```

### Ejemplo 4: Auditoría de tarifa específica

```sql
-- Búsqueda directa por tariff_version_id (indexado)
SELECT * FROM activity_logs 
WHERE tariff_version_id = 3 
AND fecha BETWEEN '2025-01-01' AND '2025-12-31'
ORDER BY fecha DESC;
```

---

## 📊 Análisis y Agregaciones

### Ejemplo: Tasa de éxito de cálculos de cotización

```sql
SELECT 
    DATE(fecha) as dia,
    COUNT(*) as total_calculos,
    SUM(CASE WHEN event_type = 'QUOTE_CALC_SUCCESS' THEN 1 ELSE 0 END) as exitosos,
    SUM(CASE WHEN event_type = 'QUOTE_CALC_FAILURE' THEN 1 ELSE 0 END) as fallidos,
    ROUND(SUM(CASE WHEN event_type = 'QUOTE_CALC_SUCCESS' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as tasa_exito
FROM activity_logs
WHERE event_type IN ('QUOTE_CALC_SUCCESS', 'QUOTE_CALC_FAILURE')
AND fecha >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE(fecha)
ORDER BY dia DESC;
```

### Ejemplo: Tiempo promedio de cálculo por tarifa

```sql
SELECT 
    tariff_version_id,
    tariff_code,
    COUNT(*) as total_calculos,
    AVG(duration) as tiempo_promedio_ms,
    MIN(duration) as tiempo_minimo_ms,
    MAX(duration) as tiempo_maximo_ms
FROM activity_logs
WHERE event_type = 'QUOTE_CALC_SUCCESS'
AND tariff_version_id IS NOT NULL
AND fecha >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY tariff_version_id, tariff_code
ORDER BY tiempo_promedio_ms DESC;
```

---

## 🎯 Beneficios del Logging Estructurado JSON

✅ **Campos indexables**: Búsquedas 100x más rápidas que regex  
✅ **Análisis automatizado**: Fácil integración con ELK, Datadog, Splunk  
✅ **Trazabilidad financiera**: `quote_id`, `quote_amount`, `tariff_version_id`  
✅ **Compliance**: Todos los datos críticos son campos separados  
✅ **Debugging eficiente**: Correlación por `trace_id`  
✅ **Auditoría forense**: Reconstrucción completa de transacciones  

---

## 📚 Integración con Sistemas de Agregación

### ELK Stack (Elasticsearch, Logstash, Kibana)

```json
// Logstash filter
filter {
  json {
    source => "message"
  }
  
  // Todos los campos JSON son automáticamente indexables
  // Búsquedas en Kibana:
  // event_type:"QUOTE_CALC_FAILURE"
  // quote_id:12345
  // client_rut:"76.123.456-7"
  // tariff_version_id:3
}
```

### Datadog

```javascript
// Los logs JSON se indexan automáticamente
// Búsquedas en Datadog:
// @event_type:TARIFF_SYNC_FAILURE
// @quote_id:12345
// @severity:critical
```

---

**El logging estructurado JSON garantiza trazabilidad completa y análisis eficiente para sistemas B2B críticos.** 🚀
