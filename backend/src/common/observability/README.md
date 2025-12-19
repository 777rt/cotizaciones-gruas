# Sistema de Observabilidad para Cotizaciones B2B

## 🎯 Objetivo

Implementar una arquitectura de observabilidad completa que garantice la **trazabilidad forense** de cada transacción de cotización en un sistema B2B crítico.

## 📊 Los 3 Pilares de Observabilidad

### 1. **LOGS** - Registro Estructurado de Eventos
- Cada log incluye `trace_id` para correlación distribuida
- Niveles de severidad según RFC 5424 (emergency, alert, critical, error, warning, notice, info, debug)
- Categorización por dominio (cotizacion, cliente, equipo, api, database, security, audit)
- Contexto enriquecido: usuario, operación, recursos, métricas

### 2. **MÉTRICAS** - Datos Cuantitativos de Rendimiento
- Tiempos de respuesta de operaciones
- Uso de recursos (CPU, memoria)
- Métricas de base de datos (query time, slow queries)
- KPIs de negocio (cotizaciones creadas, aprobadas, rechazadas)

### 3. **TRAZAS** - Seguimiento Distribuido
- `trace_id`: Identificador único por transacción (persiste en toda la cadena)
- `span_id`: Identificador de operación específica
- `parent_span_id`: Jerarquía de llamadas
- Propagación de contexto entre servicios vía HTTP headers

## 🔧 Arquitectura Implementada

```
┌─────────────────────────────────────────────────────────────┐
│                    HTTP Request                             │
│                         ↓                                   │
│              TraceInterceptor                               │
│         (Extrae/Genera trace_id)                           │
│                         ↓                                   │
│         AsyncLocalStorage Context                           │
│    ┌────────────────────────────────────┐                  │
│    │  TraceContext {                    │                  │
│    │    traceId: "uuid-v4"              │                  │
│    │    spanId: "uuid-v4"               │                  │
│    │    userId, userName, userRole      │                  │
│    │    operationType, resourceId       │                  │
│    │    clientIp, userAgent             │                  │
│    │  }                                 │                  │
│    └────────────────────────────────────┘                  │
│                         ↓                                   │
│              Business Logic                                 │
│    (Service, Controller, Repository)                        │
│                         ↓                                   │
│         ObservabilityLogger                                 │
│    ┌────────────────────────────────────┐                  │
│    │  Structured Log {                  │                  │
│    │    timestamp, traceId, spanId      │                  │
│    │    level, category, message        │                  │
│    │    userId, operationType           │                  │
│    │    metrics, businessData           │                  │
│    │  }                                 │                  │
│    └────────────────────────────────────┘                  │
│                         ↓                                   │
│         Log Aggregation System                              │
│    (ELK Stack, Datadog, New Relic)                         │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Uso en Servicios

### Ejemplo 1: Logging Básico en un Servicio

```typescript
import { Injectable } from '@nestjs/common';
import { 
    ObservabilityLogger, 
    LogCategory,
    TraceContextManager 
} from '../common/observability';

@Injectable()
export class CotizacionesService {
    constructor(
        private readonly logger: ObservabilityLogger,
    ) {}

    async crearCotizacion(data: CreateCotizacionDto) {
        // El trace_id ya está disponible gracias al TraceInterceptor
        const traceId = TraceContextManager.getTraceId();
        
        this.logger.info(
            'Iniciando creación de cotización',
            LogCategory.COTIZACION,
            { 
                clienteId: data.cliente_id,
                equipoId: data.equipo_id 
            }
        );

        try {
            const cotizacion = await this.repository.save(data);
            
            // Log de auditoría con datos de negocio
            this.logger.audit(
                'Cotización creada exitosamente',
                {
                    cotizacionId: cotizacion.id,
                    clienteId: data.cliente_id,
                    montoTotal: cotizacion.monto_total,
                },
                { traceId }
            );

            return cotizacion;
        } catch (error) {
            this.logger.error(
                'Error al crear cotización',
                LogCategory.COTIZACION,
                error,
                { 
                    clienteId: data.cliente_id,
                    errorDetails: error.message 
                }
            );
            throw error;
        }
    }
}
```

### Ejemplo 2: Operaciones Anidadas con Spans

```typescript
async procesarCotizacionCompleja(id: number) {
    // Operación principal
    this.logger.info('Procesando cotización compleja', LogCategory.COTIZACION, { id });

    // Operación anidada 1: Validar cliente
    await TraceContextManager.runChildSpan(
        'validar-cliente',
        { cotizacionId: id },
        async () => {
            this.logger.debug('Validando cliente', LogCategory.CLIENTE);
            await this.validarCliente(id);
        }
    );

    // Operación anidada 2: Calcular precios
    await TraceContextManager.runChildSpan(
        'calcular-precios',
        { cotizacionId: id },
        async () => {
            this.logger.debug('Calculando precios', LogCategory.COTIZACION);
            await this.calcularPrecios(id);
        }
    );

    // Operación anidada 3: Generar PDF
    await TraceContextManager.runChildSpan(
        'generar-pdf',
        { cotizacionId: id },
        async () => {
            this.logger.debug('Generando PDF', LogCategory.COTIZACION);
            await this.generarPDF(id);
        }
    );
}
```

### Ejemplo 3: Métricas de Rendimiento

```typescript
import { MetricsService } from '../common/observability';

@Injectable()
export class CotizacionesService {
    constructor(
        private readonly logger: ObservabilityLogger,
        private readonly metrics: MetricsService,
    ) {}

    async calcularTarifa(data: any) {
        // Medir tiempo de ejecución automáticamente
        return await this.metrics.measureOperation(
            'calcular-tarifa-ltl',
            async () => {
                // Lógica de cálculo compleja
                const resultado = await this.calcularTarifaLTL(data);
                
                // Registrar métrica de negocio
                this.metrics.recordBusiness({
                    cotizacionesCreadas: 1,
                    valorTotalCotizaciones: resultado.monto,
                });

                return resultado;
            }
        );
    }
}
```

### Ejemplo 4: Logging de Base de Datos

```typescript
async findCotizacionById(id: number) {
    const startTime = Date.now();
    
    try {
        const result = await this.repository.findOne({ where: { id } });
        const duration = Date.now() - startTime;
        
        this.logger.database(
            'SELECT',
            'cotizaciones',
            duration,
            true,
            { cotizacionId: id, found: !!result }
        );

        return result;
    } catch (error) {
        const duration = Date.now() - startTime;
        
        this.logger.database(
            'SELECT',
            'cotizaciones',
            duration,
            false,
            { cotizacionId: id, error: error.message }
        );
        
        throw error;
    }
}
```

## 🔍 Reconstrucción Forense de Transacciones

Cuando ocurre un error en una cotización, el `trace_id` permite reconstruir **toda la cadena de eventos**:

```bash
# Buscar todos los logs de una transacción específica
grep "trace_id: abc-123-def-456" logs/*.log

# Resultado esperado:
[2025-12-19T08:00:00Z] INFO [cotizacion] trace_id=abc-123 span_id=span-1 "Iniciando creación de cotización"
[2025-12-19T08:00:01Z] DEBUG [database] trace_id=abc-123 span_id=span-2 parent_span_id=span-1 "SELECT clientes - 45ms"
[2025-12-19T08:00:02Z] DEBUG [cotizacion] trace_id=abc-123 span_id=span-3 parent_span_id=span-1 "Calculando tarifa LTL"
[2025-12-19T08:00:03Z] ERROR [cotizacion] trace_id=abc-123 span_id=span-1 "Error: Cliente no tiene crédito disponible"
```

## 📈 Análisis de Métricas

```typescript
// Obtener estadísticas de rendimiento
const stats = metricsService.getPerformanceStats('calcular-tarifa-ltl');
console.log(stats);
// {
//   count: 1523,
//   avgDuration: 234,  // ms
//   minDuration: 45,
//   maxDuration: 1200,
//   successRate: 98.5  // %
// }

// Detectar queries lentas
const dbStats = metricsService.getDatabaseStats('cotizaciones');
console.log(dbStats);
// {
//   count: 5432,
//   avgQueryTime: 67,  // ms
//   slowQueries: 23    // queries > 100ms
// }
```

## 🔐 Seguridad y Compliance

- **No se registran datos sensibles**: Contraseñas, tokens, datos de tarjetas
- **Logs de auditoría**: Todos los cambios críticos quedan registrados
- **Retención**: Los logs se mantienen según políticas de compliance
- **Encriptación**: En producción, logs encriptados en tránsito y reposo

## 🎯 Beneficios para Sistemas B2B Críticos

1. **Trazabilidad Forense Completa**: Reconstruir cualquier transacción de cotización
2. **Detección Temprana de Problemas**: Alertas basadas en métricas y logs
3. **Análisis de SLA**: Medir tiempos de respuesta y cumplimiento de acuerdos
4. **Debugging Distribuido**: Seguir requests a través de múltiples servicios
5. **Auditoría de Compliance**: Evidencia de todas las operaciones críticas
6. **Optimización de Rendimiento**: Identificar cuellos de botella

## 📦 Integración en app.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ObservabilityModule } from './common/observability';

@Module({
    imports: [
        ObservabilityModule, // ← Importar globalmente
        // ... otros módulos
    ],
})
export class AppModule {}
```

## 🚨 Alertas y Monitoreo

En producción, los logs estructurados se envían a sistemas de agregación que permiten:

- **Alertas en tiempo real**: Notificación cuando `level=critical` o `level=error`
- **Dashboards**: Visualización de métricas de negocio y técnicas
- **Análisis de tendencias**: Detección de degradación de rendimiento
- **Correlación de eventos**: Relacionar errores con cambios en el sistema

## 📚 Referencias

- RFC 5424: The Syslog Protocol
- OpenTelemetry: Estándar de observabilidad
- The 3 Pillars of Observability (Logs, Metrics, Traces)
- Distributed Tracing Best Practices
