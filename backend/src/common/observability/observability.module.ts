import { Module, Global } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TraceInterceptor } from './trace.interceptor';
import { MetricsService } from './metrics.service';
import { ObservabilityLogger } from './observability-logger';
import { DynamicLoggingService } from './dynamic-logging.service';
import { DynamicLoggingController } from './dynamic-logging.controller';

/**
 * Módulo Global de Observabilidad
 * 
 * Implementa los 3 pilares de observabilidad para sistemas B2B críticos:
 * 
 * 1. LOGS: Logging estructurado con contexto de trazabilidad distribuida
 *    - Cada evento incluye trace_id para correlación
 *    - Niveles de severidad según RFC 5424
 *    - Categorización por dominio de negocio
 *    - Contexto enriquecido (usuario, operación, recursos)
 *    - NUEVO: Gestión dinámica de niveles en tiempo de ejecución
 * 
 * 2. MÉTRICAS: Recolección de datos cuantitativos de rendimiento
 *    - Tiempos de respuesta de operaciones
 *    - Uso de recursos (CPU, memoria)
 *    - Métricas de base de datos
 *    - KPIs de negocio
 * 
 * 3. TRAZAS: Seguimiento distribuido de transacciones
 *    - trace_id único por transacción
 *    - span_id para operaciones anidadas
 *    - Propagación de contexto entre servicios
 *    - Reconstrucción forense completa
 * 
 * NUEVO: Gestión Dinámica de Verbosidad (Runtime Logging Level Setting)
 * - Control de niveles de log en tiempo real sin reiniciar
 * - Gestión granular por módulo (PricingEngine, ERP_Connector, etc.)
 * - Optimización de costos FinOps (reducir ingesta en producción)
 * - Modo de emergencia para incidentes críticos
 * - API REST para administración
 */
@Global()
@Module({
    controllers: [
        DynamicLoggingController, // API REST para gestión de niveles
    ],
    providers: [
        // Servicio de métricas
        MetricsService,

        // Servicio de gestión dinámica de niveles
        DynamicLoggingService,

        // Logger estructurado
        {
            provide: ObservabilityLogger,
            useFactory: () => new ObservabilityLogger('cotizaciones-gruas-backend'),
        },

        // Interceptor global de trazabilidad
        {
            provide: APP_INTERCEPTOR,
            useClass: TraceInterceptor,
        },
    ],
    exports: [
        MetricsService,
        ObservabilityLogger,
        DynamicLoggingService, // Exportar para uso en otros módulos
    ],
})
export class ObservabilityModule { }
