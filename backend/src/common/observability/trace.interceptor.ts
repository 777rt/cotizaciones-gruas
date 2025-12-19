import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { TraceContextManager } from './trace-context';
import { ObservabilityLogger, LogCategory } from './observability-logger';

/**
 * Interceptor de Trazabilidad HTTP
 * 
 * Este interceptor es fundamental para la observabilidad en sistemas B2B críticos.
 * Garantiza que cada request HTTP tenga un trace_id único que persiste a través
 * de toda la cadena de ejecución, permitiendo la reconstrucción forense completa
 * de cualquier transacción de cotización.
 * 
 * Funcionalidades:
 * 1. Extrae o genera trace_id para cada request
 * 2. Propaga el contexto de trazabilidad a través de AsyncLocalStorage
 * 3. Enriquece el contexto con información del usuario autenticado
 * 4. Registra métricas de rendimiento de cada request
 * 5. Captura errores con contexto completo
 */
@Injectable()
export class TraceInterceptor implements NestInterceptor {
    private readonly logger = new ObservabilityLogger('TraceInterceptor');

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();

        // Timestamp de inicio para medir duración
        const startTime = Date.now();

        // Extraer información del request
        const method = request.method;
        const path = request.url;
        const clientIp = this.extractClientIp(request);
        const userAgent = request.headers['user-agent'];

        // Extraer o generar contexto de trazabilidad
        const incomingContext = TraceContextManager.extractContextFromHeaders(request.headers);

        // Crear contexto completo
        const traceContext = TraceContextManager.createContext({
            ...incomingContext,
            clientIp,
            userAgent,
            metadata: {
                method,
                path,
                query: request.query,
                // No incluir body completo por seguridad, solo metadata relevante
                hasBody: !!request.body,
            },
        });

        // Inyectar trace_id en los headers de respuesta para debugging
        response.setHeader('X-Trace-Id', traceContext.traceId);
        response.setHeader('X-Span-Id', traceContext.spanId);

        // Ejecutar el request dentro del contexto de trazabilidad
        return new Observable((subscriber) => {
            TraceContextManager.runWithContext(traceContext, async () => {
                // Enriquecer contexto con información del usuario si está autenticado
                if (request.user) {
                    TraceContextManager.setUserContext(
                        request.user.id,
                        request.user.nombre || request.user.nombre_usuario,
                        request.user.rol
                    );
                }

                // Log de inicio del request
                this.logger.debug(
                    `Request iniciado: ${method} ${path}`,
                    LogCategory.API,
                    {
                        query: request.query,
                        params: request.params,
                    }
                );

                // Ejecutar el handler
                next.handle()
                    .pipe(
                        tap({
                            next: (data) => {
                                const duration = Date.now() - startTime;
                                const statusCode = response.statusCode;

                                // Log de request completado con métricas
                                this.logger.httpRequest(
                                    method,
                                    path,
                                    statusCode,
                                    duration,
                                    {
                                        responseSize: JSON.stringify(data || {}).length,
                                        success: true,
                                    }
                                );

                                // Log de performance si excede umbrales
                                if (duration > 1000) {
                                    this.logger.warning(
                                        `Request lento detectado: ${method} ${path} (${duration}ms)`,
                                        LogCategory.PERFORMANCE,
                                        {
                                            duration,
                                            threshold: 1000,
                                            path,
                                        }
                                    );
                                }

                                subscriber.next(data);
                                subscriber.complete();
                            },
                            error: (error) => {
                                const duration = Date.now() - startTime;
                                const statusCode = error.status || 500;

                                // Log de error con contexto completo
                                this.logger.error(
                                    `Request fallido: ${method} ${path}`,
                                    LogCategory.API,
                                    error,
                                    {
                                        duration,
                                        statusCode,
                                        errorType: error.name,
                                        path,
                                    }
                                );

                                // Log crítico para errores 500
                                if (statusCode >= 500) {
                                    this.logger.critical(
                                        `Error interno del servidor: ${method} ${path}`,
                                        LogCategory.SYSTEM,
                                        {
                                            error: error.message,
                                            stack: error.stack,
                                            path,
                                        }
                                    );
                                }

                                subscriber.error(error);
                            },
                        })
                    )
                    .subscribe();
            }).catch((error) => {
                subscriber.error(error);
            });
        });
    }

    /**
     * Extrae la IP real del cliente considerando proxies y load balancers
     */
    private extractClientIp(request: any): string {
        return (
            request.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
            request.headers['x-real-ip'] ||
            request.connection?.remoteAddress ||
            request.socket?.remoteAddress ||
            'unknown'
        );
    }
}
