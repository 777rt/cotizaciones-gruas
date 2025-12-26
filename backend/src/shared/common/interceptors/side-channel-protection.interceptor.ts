import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, delay } from 'rxjs/operators';

/**
 * Interceptor para prevenir Side-Channel Attacks mediante timing
 * 
 * ATAQUES PREVENIDOS:
 * 1. Timing Attack: Análisis de tiempo de respuesta para deducir información
 * 2. Error-based Information Leakage: Mensajes de error que revelan estado interno
 * 3. Resource Consumption Analysis: Análisis de CPU/memoria para inferir datos
 * 
 * TÉCNICAS APLICADAS:
 * - Constant-time responses: Todas las respuestas toman el mismo tiempo
 * - Response normalization: Mensajes de error genéricos
 * - Noise injection: Variación aleatoria mínima para dificultar análisis estadístico
 */
@Injectable()
export class SideChannelProtectionInterceptor implements NestInterceptor {
    // Tiempo base de respuesta (ms)
    private readonly BASE_RESPONSE_TIME = 100;

    // Variación aleatoria máxima (ms) para dificultar análisis estadístico
    private readonly MAX_JITTER = 50;

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const startTime = Date.now();

        return next.handle().pipe(
            map(data => {
                // Calcular tiempo transcurrido
                const elapsed = Date.now() - startTime;

                // Calcular delay necesario para tiempo constante
                const jitter = Math.random() * this.MAX_JITTER;
                const targetTime = this.BASE_RESPONSE_TIME + jitter;
                const delayNeeded = Math.max(0, targetTime - elapsed);

                // 🔒 SEGURIDAD: Normalizar respuesta para prevenir information leakage
                const normalizedData = this.normalizeResponse(data, request);

                // Aplicar delay si es necesario (constant-time)
                if (delayNeeded > 0) {
                    return new Promise(resolve => {
                        setTimeout(() => resolve(normalizedData), delayNeeded);
                    });
                }

                return normalizedData;
            })
        );
    }

    /**
     * Normaliza la respuesta para prevenir information leakage
     */
    private normalizeResponse(data: any, request: any): any {
        // Si es un error, normalizar el mensaje
        if (data && data.statusCode && data.statusCode >= 400) {
            return this.normalizeError(data);
        }

        // Si es una respuesta de pricing, eliminar metadata sensible
        if (this.isPricingResponse(data)) {
            return this.sanitizePricingResponse(data);
        }

        return data;
    }

    /**
     * Normaliza errores para prevenir information leakage
     */
    private normalizeError(error: any): any {
        const statusCode = error.statusCode || 500;

        // Mensajes genéricos por código de estado
        const genericMessages = {
            400: 'Invalid request',
            401: 'Authentication required',
            403: 'Access denied',
            404: 'Resource not found',
            429: 'Too many requests',
            500: 'Internal server error'
        };

        return {
            statusCode,
            message: genericMessages[statusCode] || 'An error occurred',
            timestamp: new Date().toISOString(),
            // NO incluir: stack trace, detalles internos, rutas, etc.
        };
    }

    /**
     * Detecta si es una respuesta de pricing
     */
    private isPricingResponse(data: any): boolean {
        return data && (
            data.hasOwnProperty('finalPrice') ||
            data.hasOwnProperty('subtotal') ||
            data.hasOwnProperty('total') ||
            data.hasOwnProperty('precio_final')
        );
    }

    /**
     * Sanitiza respuesta de pricing para prevenir leakage de descuentos exclusivos
     */
    private sanitizePricingResponse(data: any): any {
        const sanitized = { ...data };

        // Eliminar metadata que podría revelar descuentos exclusivos
        delete sanitized.breakdown;
        delete sanitized.metadata;
        delete sanitized.discountFactor;
        delete sanitized.appliedRules;
        delete sanitized.internalCalculations;

        // Redondear precios para prevenir análisis de precisión
        if (sanitized.finalPrice) {
            sanitized.finalPrice = Math.round(sanitized.finalPrice * 100) / 100;
        }
        if (sanitized.total) {
            sanitized.total = Math.round(sanitized.total * 100) / 100;
        }
        if (sanitized.subtotal) {
            sanitized.subtotal = Math.round(sanitized.subtotal * 100) / 100;
        }

        return sanitized;
    }
}

/**
 * Servicio para detectar intentos de side-channel attacks
 */
@Injectable()
export class SideChannelDetectionService {
    private requestTimings: Map<string, number[]> = new Map();
    private readonly TIMING_WINDOW = 100; // Mantener últimos 100 requests
    private readonly ANOMALY_THRESHOLD = 3; // Desviaciones estándar

    /**
     * Registra timing de request para análisis
     */
    recordTiming(fingerprint: string, duration: number): void {
        if (!this.requestTimings.has(fingerprint)) {
            this.requestTimings.set(fingerprint, []);
        }

        const timings = this.requestTimings.get(fingerprint)!;
        timings.push(duration);

        // Mantener solo últimos N requests
        if (timings.length > this.TIMING_WINDOW) {
            timings.shift();
        }
    }

    /**
     * Detecta si hay un patrón sospechoso de timing attacks
     */
    detectTimingAttack(fingerprint: string): boolean {
        const timings = this.requestTimings.get(fingerprint);
        if (!timings || timings.length < 30) {
            return false; // No hay suficientes datos
        }

        // Calcular estadísticas
        const mean = timings.reduce((a, b) => a + b, 0) / timings.length;
        const variance = timings.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / timings.length;
        const stdDev = Math.sqrt(variance);

        // Detectar si hay muchos requests con timing muy preciso (sospechoso)
        const preciseRequests = timings.filter(t =>
            Math.abs(t - mean) < stdDev / 10
        ).length;

        const preciseRatio = preciseRequests / timings.length;

        // Si más del 70% de requests tienen timing muy preciso, es sospechoso
        if (preciseRatio > 0.7) {
            console.warn(`🚨 TIMING ATTACK SUSPECTED: ${fingerprint} has ${preciseRatio * 100}% precise timings`);
            return true;
        }

        return false;
    }

    /**
     * Genera fingerprint único por cliente
     */
    generateFingerprint(ip: string, userAgent: string): string {
        const crypto = require('crypto');
        return crypto.createHash('sha256').update(`${ip}:${userAgent}`).digest('hex');
    }
}
