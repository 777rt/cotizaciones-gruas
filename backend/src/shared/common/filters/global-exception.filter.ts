import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Global Exception Filter
 * Captura todas las excepciones y devuelve una respuesta JSON estandarizada
 * Incluye logging automático y manejo de errores no controlados
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(GlobalExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let errorName = 'InternalServerError';
        let errors: any = null;

        // Determinar el tipo de excepción
        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();

            if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                message = (exceptionResponse as any).message || exception.message;
                errors = (exceptionResponse as any).errors || null;
                errorName = (exceptionResponse as any).error || exception.name;
            } else {
                message = exceptionResponse as string;
                errorName = exception.name;
            }
        } else if (exception instanceof Error) {
            message = exception.message;
            errorName = exception.name;
        }

        // Construir respuesta estandarizada
        const errorResponse = {
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            message,
            error: errorName,
            ...(errors && { errors }),
        };

        // Log del error (Solo 500)
        if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error(
                `${request.method} ${request.url} - ${status} - ${message}`,
                exception instanceof Error ? exception.stack : '',
            );
        }

        // Enviar respuesta
        response.status(status).json(errorResponse);
    }
}
