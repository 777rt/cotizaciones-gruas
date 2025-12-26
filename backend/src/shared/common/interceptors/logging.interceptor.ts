import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

/**
 * Logging Interceptor
 * Registra cada petición HTTP en formato JSON estructurado
 * Incluye: método, URL, status, tiempo de respuesta, correlation ID
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger('HTTP');

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const ctx = context.switchToHttp();
        const request = ctx.getRequest<Request>();
        const response = ctx.getResponse<Response>();

        const { method, url, headers, body } = request;
        const correlationId = headers['x-correlation-id'] || this.generateCorrelationId();
        const startTime = Date.now();

        // Agregar correlation ID al request para uso posterior
        (request as any).correlationId = correlationId;

        return next.handle().pipe(
            tap({
                next: (data) => {
                    const duration = Date.now() - startTime;
                    const { statusCode } = response;

                    // Log en formato JSON estructurado
                    const logData = {
                        timestamp: new Date().toISOString(),
                        correlationId,
                        method,
                        url,
                        statusCode,
                        duration: `${duration}ms`,
                        userAgent: headers['user-agent'] || 'N/A',
                        ip: request.ip || request.socket.remoteAddress,
                    };

                    // Colorear según status code
                    if (statusCode >= 500) {
                        this.logger.error(JSON.stringify(logData));
                    } else if (statusCode >= 400) {
                        this.logger.warn(JSON.stringify(logData));
                    } else {
                        this.logger.log(JSON.stringify(logData));
                    }
                },
                error: (error) => {
                    const duration = Date.now() - startTime;

                    const logData = {
                        timestamp: new Date().toISOString(),
                        correlationId,
                        method,
                        url,
                        statusCode: error.status || 500,
                        duration: `${duration}ms`,
                        error: error.message,
                        userAgent: headers['user-agent'] || 'N/A',
                        ip: request.ip || request.socket.remoteAddress,
                    };

                    this.logger.error(JSON.stringify(logData));
                },
            }),
        );
    }

    private generateCorrelationId(): string {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}
