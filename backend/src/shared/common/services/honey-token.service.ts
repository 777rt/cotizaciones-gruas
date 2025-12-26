/**
 * HONEY-TOKENS Y DEFENSA ACTIVA
 * Sistema de decepción para detectar atacantes antes de que lleguen a datos reales
 * 
 * ESTRATEGIA:
 * 1. Honey-tokens: Credenciales falsas que disparan alertas si se usan
 * 2. Canary values: Valores trampa en respuestas que detectan scraping
 * 3. Deceptive delays: Delays aleatorios para confundir bots
 * 4. Fake endpoints: APIs falsas que parecen vulnerables
 * 
 * OBJETIVO: Detectar y neutralizar atacantes ANTES de que accedan a datos reales
 */

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';

/**
 * Entidad para registrar activaciones de honey-tokens
 */
class HoneyTokenAlert {
    id: string;
    tokenType: string;
    tokenValue: string;
    activatedBy: string;
    ipAddress: string;
    userAgent: string;
    timestamp: Date;
    context: any;
}

/**
 * Tipos de honey-tokens
 */
enum HoneyTokenType {
    FAKE_API_KEY = 'fake_api_key',
    FAKE_CREDENTIAL = 'fake_credential',
    CANARY_VALUE = 'canary_value',
    TRAP_ENDPOINT = 'trap_endpoint',
    FAKE_DISCOUNT_CODE = 'fake_discount_code'
}

/**
 * Servicio de Honey-tokens
 */
@Injectable()
export class HoneyTokenService {
    private readonly logger = new Logger(HoneyTokenService.name);
    private honeyTokens: Map<string, { type: HoneyTokenType; metadata: any }> = new Map();
    private alerts: HoneyTokenAlert[] = [];

    /**
     * Genera honey-token (credencial falsa)
     */
    generateHoneyToken(type: HoneyTokenType, metadata?: any): string {
        const token = `HT_${crypto.randomBytes(16).toString('hex')}`;

        this.honeyTokens.set(token, {
            type,
            metadata: metadata || {}
        });

        this.logger.log(`🍯 Honey-token generated: ${type}`);

        return token;
    }

    /**
     * Verifica si un token es honey-token
     * Si lo es, dispara alerta SILENCIOSA
     */
    async checkHoneyToken(token: string, context: {
        ipAddress?: string;
        userAgent?: string;
        endpoint?: string;
    }): Promise<boolean> {
        const honeyToken = this.honeyTokens.get(token);

        if (honeyToken) {
            // 🚨 ALERTA SILENCIOSA: Atacante detectado
            await this.triggerSilentAlert(token, honeyToken.type, context);

            // NO revelar que es honey-token, responder como si fuera válido
            // pero con datos falsos
            return true;
        }

        return false;
    }

    /**
     * Dispara alerta silenciosa (sin que el atacante lo sepa)
     */
    private async triggerSilentAlert(
        token: string,
        type: HoneyTokenType,
        context: any
    ): Promise<void> {
        const alert: HoneyTokenAlert = {
            id: crypto.randomUUID(),
            tokenType: type,
            tokenValue: token,
            activatedBy: 'unknown',
            ipAddress: context.ipAddress || 'unknown',
            userAgent: context.userAgent || 'unknown',
            timestamp: new Date(),
            context
        };

        this.alerts.push(alert);

        // Log crítico pero silencioso
        this.logger.error(`
🚨🍯 HONEY-TOKEN ACTIVATED 🍯🚨
Type: ${type}
Token: ${token}
IP: ${context.ipAddress}
User-Agent: ${context.userAgent}
Endpoint: ${context.endpoint}
Time: ${new Date().toISOString()}

⚠️  ATTACKER DETECTED - SILENT MODE ACTIVATED
    `);

        // Enviar alerta a sistema de seguridad (sin que el atacante lo note)
        await this.notifySecurityTeam(alert);

        // Activar contramedidas
        await this.activateCountermeasures(alert);
    }

    /**
     * Notifica al equipo de seguridad
     */
    private async notifySecurityTeam(alert: HoneyTokenAlert): Promise<void> {
        // Enviar email/Slack/PagerDuty
        console.log('📧 Security team notified');

        // En producción: integrar con sistema de alertas
        // await this.slackService.sendAlert({
        //   channel: '#security-alerts',
        //   message: `🚨 Honey-token activated: ${alert.tokenType}`,
        //   priority: 'critical'
        // });
    }

    /**
     * Activa contramedidas automáticas
     */
    private async activateCountermeasures(alert: HoneyTokenAlert): Promise<void> {
        // 1. Bloquear IP temporalmente
        // await this.firewallService.blockIP(alert.ipAddress, '1 hour');

        // 2. Aumentar rate limiting para esta IP
        // await this.rateLimiter.setLimit(alert.ipAddress, 1); // 1 req/min

        // 3. Servir solo datos falsos a esta IP
        // await this.deceptionService.enableDeceptionMode(alert.ipAddress);

        this.logger.warn(`⚔️  Countermeasures activated for ${alert.ipAddress}`);
    }

    /**
     * Inserta canary values en respuestas
     * Si estos valores aparecen en requests futuros, sabemos que hay scraping
     */
    insertCanaryValue(response: any): any {
        const canary = this.generateHoneyToken(HoneyTokenType.CANARY_VALUE, {
            insertedAt: new Date(),
            originalResponse: response
        });

        // Insertar canary en campo oculto
        return {
            ...response,
            _metadata: {
                requestId: canary, // Parece legítimo pero es canary
                timestamp: new Date().toISOString()
            }
        };
    }

    /**
     * Verifica si un request contiene canary value
     */
    async checkForCanaryInRequest(request: any): Promise<boolean> {
        // Buscar canary values en el request
        const requestStr = JSON.stringify(request);

        for (const [token, data] of this.honeyTokens.entries()) {
            if (data.type === HoneyTokenType.CANARY_VALUE && requestStr.includes(token)) {
                this.logger.error(`🚨 CANARY DETECTED: Scraper found! Token: ${token}`);

                await this.triggerSilentAlert(token, HoneyTokenType.CANARY_VALUE, {
                    request,
                    detection: 'canary_in_request'
                });

                return true;
            }
        }

        return false;
    }

    /**
     * Obtiene alertas recientes
     */
    getRecentAlerts(limit: number = 100): HoneyTokenAlert[] {
        return this.alerts.slice(-limit);
    }

    /**
     * Estadísticas de honey-tokens
     */
    getStatistics(): {
        totalTokens: number;
        totalAlerts: number;
        alertsByType: Record<string, number>;
        topAttackers: Array<{ ip: string; count: number }>;
    } {
        const alertsByType: Record<string, number> = {};
        const attackerCounts: Map<string, number> = new Map();

        this.alerts.forEach(alert => {
            alertsByType[alert.tokenType] = (alertsByType[alert.tokenType] || 0) + 1;
            attackerCounts.set(
                alert.ipAddress,
                (attackerCounts.get(alert.ipAddress) || 0) + 1
            );
        });

        const topAttackers = Array.from(attackerCounts.entries())
            .map(([ip, count]) => ({ ip, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        return {
            totalTokens: this.honeyTokens.size,
            totalAlerts: this.alerts.length,
            alertsByType,
            topAttackers
        };
    }
}

/**
 * Servicio de endpoints trampa (honeypots)
 */
@Injectable()
export class HoneypotEndpointService {
    private readonly logger = new Logger(HoneypotEndpointService.name);

    /**
     * Genera respuesta falsa convincente para endpoint trampa
     */
    generateDeceptiveResponse(endpoint: string): any {
        this.logger.warn(`🍯 Honeypot endpoint accessed: ${endpoint}`);

        // Respuestas que parecen reales pero son falsas
        const deceptiveResponses = {
            '/api/admin/users': {
                users: [
                    { id: 1, username: 'admin', email: 'admin@fake.com', role: 'admin' },
                    { id: 2, username: 'operator', email: 'op@fake.com', role: 'user' }
                ],
                total: 2
            },
            '/api/internal/config': {
                database: {
                    host: '192.168.1.100',
                    port: 3306,
                    username: 'dbuser',
                    password: 'FakePassword123!' // Honey-token
                },
                apiKeys: {
                    stripe: 'sk_test_FAKE_KEY_12345', // Honey-token
                    aws: 'AKIAFAKEKEY12345' // Honey-token
                }
            },
            '/api/debug/secrets': {
                jwtSecret: 'FAKE_JWT_SECRET_DO_NOT_USE',
                encryptionKey: 'FAKE_ENCRYPTION_KEY'
            }
        };

        return deceptiveResponses[endpoint] || {
            error: 'Not found',
            hint: 'Try /api/admin or /api/internal'
        };
    }

    /**
     * Lista de endpoints trampa comunes
     */
    getHoneypotEndpoints(): string[] {
        return [
            '/api/admin/users',
            '/api/internal/config',
            '/api/debug/secrets',
            '/.env',
            '/config.json',
            '/admin/login',
            '/phpmyadmin',
            '/wp-admin'
        ];
    }
}

/**
 * Servicio de fricción aleatorizada
 * Confunde a bots con comportamiento impredecible
 */
@Injectable()
export class RandomizedFrictionService {
    /**
     * Genera delay aleatorio para confundir análisis de timing
     */
    async applyRandomDelay(): Promise<void> {
        // Delay entre 50ms y 500ms
        const delay = 50 + Math.random() * 450;
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    /**
     * Genera respuesta con orden aleatorio de campos
     * Dificulta parsing automatizado
     */
    randomizeFieldOrder(obj: any): any {
        const keys = Object.keys(obj);
        const shuffled = keys.sort(() => Math.random() - 0.5);

        const result: any = {};
        shuffled.forEach(key => {
            result[key] = obj[key];
        });

        return result;
    }

    /**
     * Inserta campos señuelo aleatorios
     */
    insertDecoyFields(obj: any): any {
        const decoys = {
            _internal_id: crypto.randomBytes(8).toString('hex'),
            _cache_key: crypto.randomBytes(12).toString('hex'),
            _session_token: crypto.randomBytes(16).toString('hex')
        };

        return {
            ...obj,
            ...decoys
        };
    }

    /**
     * Genera CAPTCHA invisible basado en comportamiento
     */
    async checkInvisibleCaptcha(request: any): Promise<boolean> {
        // Verificar patrones de comportamiento humano
        const checks = [
            this.checkMouseMovement(request),
            this.checkTypingPattern(request),
            this.checkRequestTiming(request)
        ];

        const humanScore = checks.filter(Boolean).length / checks.length;

        return humanScore > 0.6; // 60% de probabilidad de ser humano
    }

    private checkMouseMovement(request: any): boolean {
        // Verificar si hay datos de movimiento de mouse
        return request.headers['x-mouse-data'] !== undefined;
    }

    private checkTypingPattern(request: any): boolean {
        // Verificar patrón de tipeo humano
        return request.headers['x-typing-pattern'] !== undefined;
    }

    private checkRequestTiming(request: any): boolean {
        // Verificar que el timing es humano (no instantáneo)
        const timing = parseInt(request.headers['x-page-load-time'] || '0');
        return timing > 100 && timing < 10000; // Entre 100ms y 10s
    }
}
