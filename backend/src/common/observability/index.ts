/**
 * Barrel export para el módulo de Observabilidad
 * 
 * Facilita la importación de componentes de observabilidad en toda la aplicación
 */

// Contexto de trazabilidad
export { TraceContextManager, TraceContext } from './trace-context';

// Logger estructurado
export {
    ObservabilityLogger,
    LogLevel,
    LogCategory,
    StructuredLog
} from './observability-logger';

// Métricas
export {
    MetricsService,
    PerformanceMetrics,
    DatabaseMetrics,
    BusinessMetrics
} from './metrics.service';

// Interceptor
export { TraceInterceptor } from './trace.interceptor';

// Módulo
export { ObservabilityModule } from './observability.module';

// Eventos de negocio y logging estructurado JSON
export {
    BusinessEventType,
    QuoteEventType,
    TariffEventType,
    ClientEventType,
    EquipmentEventType,
    IntegrationEventType,
    SecurityEventType,
    SystemEventType,
    StructuredBusinessLog,
    BusinessLogBuilder,
} from './business-events';

// Formateador JSON
export { JsonLogFormatter, jsonLogFormatter } from './json-log-formatter';

// Gestión dinámica de niveles de logging
export {
    DynamicLoggingService,
    dynamicLoggingService,
    LoggingModule,
    ModuleLogConfig,
    LogConfigChange,
} from './dynamic-logging.service';

export { DynamicLoggingController } from './dynamic-logging.controller';
