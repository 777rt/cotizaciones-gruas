import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BotDetectionLog } from '../entities/bot-detection-log.entity';

/**
 * Guard para detectar y bloquear bots/scrapers
 * OWASP ASVS V13.2.3: Protección contra scraping automatizado
 */
@Injectable()
export class BotProtectionGuard implements CanActivate {
    // Patrones de User-Agent sospechosos
    private readonly SUSPICIOUS_USER_AGENTS = [
        /bot/i,
        /crawler/i,
        /spider/i,
        /scraper/i,
        /curl/i,
        /wget/i,
        /python-requests/i,
        /java/i,
        /okhttp/i,
        /axios/i, // Requests desde código, no navegador
        /postman/i,
        /insomnia/i,
        /httpclient/i,
    ];

    // Rate limiting agresivo para comportamiento sospechoso
    private readonly requestCounts = new Map<string, { count: number; firstRequest: number }>();
    private readonly MAX_REQUESTS_PER_MINUTE = 10;
    private readonly BLOCK_DURATION = 15 * 60 * 1000; // 15 minutos

    constructor(
        @InjectRepository(BotDetectionLog)
        private botLogRepository: Repository<BotDetectionLog>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const userAgent = request.headers['user-agent'] || '';
        const ip = request.ip || request.connection.remoteAddress;
        const fingerprint = `${ip}_${userAgent}`;

        // 1. Verificar honeypot (campo oculto que solo bots llenan)
        if (request.body && request.body._honeypot) {
            await this.logBotDetection(ip, userAgent, 'HONEYPOT_TRIGGERED');
            throw new ForbiddenException('Access denied');
        }

        // 2. Detectar User-Agent sospechoso
        const isSuspiciousUA = this.SUSPICIOUS_USER_AGENTS.some(pattern =>
            pattern.test(userAgent)
        );

        if (isSuspiciousUA) {
            await this.logBotDetection(ip, userAgent, 'SUSPICIOUS_USER_AGENT');
            throw new ForbiddenException('Automated access detected');
        }

        // 3. Detectar ausencia de User-Agent (muy sospechoso)
        if (!userAgent || userAgent.length < 10) {
            await this.logBotDetection(ip, userAgent, 'MISSING_USER_AGENT');
            throw new ForbiddenException('Invalid client');
        }

        // 4. Rate limiting basado en comportamiento
        const now = Date.now();
        const requestData = this.requestCounts.get(fingerprint);

        if (requestData) {
            const timeDiff = now - requestData.firstRequest;

            // Si está dentro del minuto y excede el límite
            if (timeDiff < 60000 && requestData.count >= this.MAX_REQUESTS_PER_MINUTE) {
                await this.logBotDetection(ip, userAgent, 'RATE_LIMIT_EXCEEDED');
                throw new ForbiddenException('Too many requests. Please slow down.');
            }

            // Resetear contador si pasó 1 minuto
            if (timeDiff >= 60000) {
                this.requestCounts.set(fingerprint, { count: 1, firstRequest: now });
            } else {
                requestData.count++;
            }
        } else {
            this.requestCounts.set(fingerprint, { count: 1, firstRequest: now });
        }

        // 5. Detectar patrones de scraping (requests secuenciales muy rápidos)
        const referer = request.headers['referer'];
        if (!referer && request.method === 'GET') {
            // GET sin referer puede ser scraping directo
            const recentRequests = await this.getRecentRequests(ip, 10000); // últimos 10 segundos

            if (recentRequests >= 5) {
                await this.logBotDetection(ip, userAgent, 'RAPID_SEQUENTIAL_REQUESTS');
                throw new ForbiddenException('Suspicious activity detected');
            }
        }

        // 6. Limpiar cache antiguo (cada 100 requests)
        if (Math.random() < 0.01) {
            this.cleanOldEntries();
        }

        return true;
    }

    private async logBotDetection(
        ip: string,
        userAgent: string,
        reason: string
    ): Promise<void> {
        try {
            const log = this.botLogRepository.create({
                ipAddress: ip,
                userAgent,
                detectionReason: reason,
                blockedUntil: new Date(Date.now() + this.BLOCK_DURATION)
            });

            await this.botLogRepository.save(log);

            console.warn(`🤖 BOT DETECTED: ${reason} from ${ip}`);
        } catch (error) {
            console.error('Error logging bot detection:', error);
        }
    }

    private async getRecentRequests(ip: string, timeWindow: number): Promise<number> {
        try {
            const since = new Date(Date.now() - timeWindow);

            const count = await this.botLogRepository.count({
                where: {
                    ipAddress: ip,
                    createdAt: since as any // TypeORM MoreThan
                }
            });

            return count;
        } catch (error) {
            return 0;
        }
    }

    private cleanOldEntries(): void {
        const now = Date.now();
        for (const [key, value] of this.requestCounts.entries()) {
            if (now - value.firstRequest > 60000) {
                this.requestCounts.delete(key);
            }
        }
    }
}
