import { Request, Response, NextFunction } from 'express';

/**
 * Correlation ID Middleware
 * Genera o extrae un Correlation ID único para cada petición
 * Permite trazabilidad completa de requests a través de logs
 */
export function CorrelationIdMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    // Obtener correlation ID del header o generar uno nuevo
    const correlationId =
        req.headers['x-correlation-id'] ||
        `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Agregar al request para uso en toda la aplicación
    (req as any).correlationId = correlationId;

    // Agregar al response header para que el cliente pueda rastrearlo
    res.setHeader('X-Correlation-ID', correlationId);

    next();
}
