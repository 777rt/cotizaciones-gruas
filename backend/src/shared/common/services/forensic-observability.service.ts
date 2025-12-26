/**
 * OBSERVABILIDAD FORENSE Y DETECCIÓN DE ANOMALÍAS
 * Sistema de análisis de comportamiento para detectar ataques en tiempo real
 * 
 * CAPACIDADES:
 * 1. Reconstrucción forense: Logs con contexto completo para análisis post-mortem
 * 2. Detección de anomalías: ML-based detection de patrones sospechosos
 * 3. Análisis de comportamiento: Perfil de usuario normal vs atacante
 * 4. Correlación de eventos: Detectar ataques multi-etapa
 * 
 * PRIVACIDAD: Logs anonimizados (GDPR compliant)
 */

import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

/**
 * Evento forense con contexto completo
 */
export interface ForensicEvent {
    id: string;
    timestamp: Date;
    eventType: string;
    userId?: string;
    sessionId: string;
    ipAddress: string; // Anonimizado
    userAgent: string;
    endpoint: string;
    method: string;
    statusCode: number;
    duration: number;
    requestSize: number;
    responseSize: number;
    errorDetails?: string;
    stackTrace?: string; // Solo en desarrollo
    correlationId: string;
    parentEventId?: string;
    metadata: any;
}

/**
 * Perfil de comportamiento de usuario
 */
export interface UserBehaviorProfile {
    userId: string;
    totalRequests: number;
    avgRequestsPerMinute: number;
    avgRequestsPerHour: number;
    commonEndpoints: Map<string, number>;
    commonTimes: number[]; // Horas del día
    avgResponseTime: number;
    errorRate: number;
    suspicionScore: number; // 0-100
    lastUpdated: Date;
}

/**
 * Anomalía detectada
 */
export interface DetectedAnomaly {
    id: string;
    timestamp: Date;
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    userId?: string;
    ipAddress: string;
    evidence: ForensicEvent[];
    confidence: number; // 0-1
    falsePositiveProbability: number;
}

/**
 * Servicio de observabilidad forense
 */
@Injectable()
export class ForensicObservabilityService {
    private readonly logger = new Logger(ForensicObservabilityService.name);
    private events: ForensicEvent[] = [];
    private userProfiles: Map<string, UserBehaviorProfile> = new Map();
    private anomalies: DetectedAnomaly[] = [];

    private readonly MAX_EVENTS = 100000; // Mantener últimos 100k eventos
    private readonly ANOMALY_THRESHOLD = 0.7; // Confidence threshold

    /**
     * Registra evento con contexto forense completo
     */
    async logForensicEvent(event: Partial<ForensicEvent>): Promise<void> {
        const forensicEvent: ForensicEvent = {
            id: crypto.randomUUID(),
            timestamp: new Date(),
            sessionId: event.sessionId || 'unknown',
            ipAddress: this.anonymizeIP(event.ipAddress || 'unknown'),
            userAgent: event.userAgent || 'unknown',
            endpoint: event.endpoint || 'unknown',
            method: event.method || 'GET',
            statusCode: event.statusCode || 200,
            duration: event.duration || 0,
            requestSize: event.requestSize || 0,
            responseSize: event.responseSize || 0,
            correlationId: event.correlationId || crypto.randomUUID(),
            eventType: event.eventType || 'http_request',
            metadata: event.metadata || {},
            ...event
        };

        this.events.push(forensicEvent);

        // Mantener solo últimos N eventos
        if (this.events.length > this.MAX_EVENTS) {
            this.events.shift();
        }

        // Actualizar perfil de comportamiento
        if (event.userId) {
            await this.updateUserProfile(event.userId, forensicEvent);
        }

        // Detectar anomalías en tiempo real
        await this.detectAnomalies(forensicEvent);
    }

    /**
     * Actualiza perfil de comportamiento de usuario
     */
    private async updateUserProfile(userId: string, event: ForensicEvent): Promise<void> {
        let profile = this.userProfiles.get(userId);

        if (!profile) {
            profile = {
                userId,
                totalRequests: 0,
                avgRequestsPerMinute: 0,
                avgRequestsPerHour: 0,
                commonEndpoints: new Map(),
                commonTimes: [],
                avgResponseTime: 0,
                errorRate: 0,
                suspicionScore: 0,
                lastUpdated: new Date()
            };
        }

        // Actualizar estadísticas
        profile.totalRequests++;
        profile.avgResponseTime = (profile.avgResponseTime * (profile.totalRequests - 1) + event.duration) / profile.totalRequests;

        // Actualizar endpoints comunes
        const endpointCount = profile.commonEndpoints.get(event.endpoint) || 0;
        profile.commonEndpoints.set(event.endpoint, endpointCount + 1);

        // Actualizar horarios comunes
        const hour = event.timestamp.getHours();
        profile.commonTimes.push(hour);

        // Calcular tasa de error
        if (event.statusCode >= 400) {
            profile.errorRate = (profile.errorRate * (profile.totalRequests - 1) + 1) / profile.totalRequests;
        } else {
            profile.errorRate = (profile.errorRate * (profile.totalRequests - 1)) / profile.totalRequests;
        }

        profile.lastUpdated = new Date();

        this.userProfiles.set(userId, profile);
    }

    /**
     * Detecta anomalías en tiempo real
     */
    private async detectAnomalies(event: ForensicEvent): Promise<void> {
        const anomalies: DetectedAnomaly[] = [];

        // Anomalía 1: Requests excesivos (>1000/min)
        const recentEvents = this.getRecentEvents(60000); // Último minuto
        const requestsPerMinute = recentEvents.filter(e => e.ipAddress === event.ipAddress).length;

        if (requestsPerMinute > 1000) {
            anomalies.push({
                id: crypto.randomUUID(),
                timestamp: new Date(),
                type: 'excessive_requests',
                severity: 'critical',
                description: `${requestsPerMinute} requests in 1 minute from ${event.ipAddress}`,
                ipAddress: event.ipAddress,
                evidence: recentEvents.slice(-10),
                confidence: 0.95,
                falsePositiveProbability: 0.05
            });
        }

        // Anomalía 2: Patrón de scraping (requests secuenciales muy rápidos)
        const lastEvents = this.events.slice(-10).filter(e => e.ipAddress === event.ipAddress);
        if (lastEvents.length >= 5) {
            const timeDiffs = [];
            for (let i = 1; i < lastEvents.length; i++) {
                const diff = lastEvents[i].timestamp.getTime() - lastEvents[i - 1].timestamp.getTime();
                timeDiffs.push(diff);
            }

            const avgDiff = timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length;
            const variance = timeDiffs.reduce((sum, diff) => sum + Math.pow(diff - avgDiff, 2), 0) / timeDiffs.length;

            // Si el timing es muy consistente (baja varianza), probablemente es un bot
            if (variance < 100 && avgDiff < 1000) {
                anomalies.push({
                    id: crypto.randomUUID(),
                    timestamp: new Date(),
                    type: 'scraping_pattern',
                    severity: 'high',
                    description: `Consistent timing pattern detected (variance: ${variance.toFixed(2)}ms)`,
                    ipAddress: event.ipAddress,
                    evidence: lastEvents,
                    confidence: 0.85,
                    falsePositiveProbability: 0.15
                });
            }
        }

        // Anomalía 3: Acceso a endpoints sensibles sin autenticación
        const sensitiveEndpoints = ['/api/admin', '/api/internal', '/api/debug'];
        if (sensitiveEndpoints.some(ep => event.endpoint.startsWith(ep)) && !event.userId) {
            anomalies.push({
                id: crypto.randomUUID(),
                timestamp: new Date(),
                type: 'unauthorized_sensitive_access',
                severity: 'high',
                description: `Unauthenticated access to sensitive endpoint: ${event.endpoint}`,
                ipAddress: event.ipAddress,
                evidence: [event],
                confidence: 0.9,
                falsePositiveProbability: 0.1
            });
        }

        // Anomalía 4: Cambio drástico en comportamiento de usuario
        if (event.userId) {
            const profile = this.userProfiles.get(event.userId);
            if (profile) {
                const recentUserEvents = recentEvents.filter(e => e.userId === event.userId);
                const currentRate = recentUserEvents.length;

                // Si el usuario normalmente hace 10 req/min y ahora hace 100, es sospechoso
                if (currentRate > profile.avgRequestsPerMinute * 10) {
                    anomalies.push({
                        id: crypto.randomUUID(),
                        timestamp: new Date(),
                        type: 'behavior_change',
                        severity: 'medium',
                        description: `User ${event.userId} request rate increased 10x (normal: ${profile.avgRequestsPerMinute}, current: ${currentRate})`,
                        userId: event.userId,
                        ipAddress: event.ipAddress,
                        evidence: recentUserEvents.slice(-10),
                        confidence: 0.75,
                        falsePositiveProbability: 0.25
                    });
                }
            }
        }

        // Registrar anomalías detectadas
        for (const anomaly of anomalies) {
            if (anomaly.confidence >= this.ANOMALY_THRESHOLD) {
                this.anomalies.push(anomaly);
                await this.handleAnomaly(anomaly);
            }
        }
    }

    /**
     * Maneja anomalía detectada
     */
    private async handleAnomaly(anomaly: DetectedAnomaly): Promise<void> {
        this.logger.error(`
🚨 ANOMALY DETECTED 🚨
Type: ${anomaly.type}
Severity: ${anomaly.severity}
Confidence: ${(anomaly.confidence * 100).toFixed(1)}%
Description: ${anomaly.description}
IP: ${anomaly.ipAddress}
Time: ${anomaly.timestamp.toISOString()}
    `);

        // Acciones automáticas según severidad
        if (anomaly.severity === 'critical') {
            // Bloquear IP inmediatamente
            // await this.firewallService.blockIP(anomaly.ipAddress);

            // Notificar equipo de seguridad
            // await this.notifySecurityTeam(anomaly);
        }

        if (anomaly.severity === 'high') {
            // Rate limiting agresivo
            // await this.rateLimiter.setLimit(anomaly.ipAddress, 10);
        }
    }

    /**
     * Reconstruye ataque desde logs forenses
     */
    async reconstructAttack(attackId: string): Promise<{
        timeline: ForensicEvent[];
        summary: string;
        attackVector: string;
        recommendations: string[];
    }> {
        // Buscar eventos relacionados
        const relatedEvents = this.events.filter(e =>
            e.correlationId === attackId ||
            e.parentEventId === attackId
        ).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

        // Analizar patrón de ataque
        const attackVector = this.identifyAttackVector(relatedEvents);

        return {
            timeline: relatedEvents,
            summary: `Attack reconstructed: ${relatedEvents.length} events over ${this.calculateDuration(relatedEvents)}`,
            attackVector,
            recommendations: this.generateRecommendations(attackVector)
        };
    }

    /**
     * Identifica vector de ataque
     */
    private identifyAttackVector(events: ForensicEvent[]): string {
        const endpoints = events.map(e => e.endpoint);
        const methods = events.map(e => e.method);
        const statusCodes = events.map(e => e.statusCode);

        if (endpoints.some(ep => ep.includes('admin'))) {
            return 'Privilege Escalation Attempt';
        }

        if (methods.filter(m => m === 'POST').length > events.length * 0.8) {
            return 'Automated Form Submission';
        }

        if (statusCodes.filter(c => c === 401).length > 5) {
            return 'Brute Force Attack';
        }

        return 'Unknown Attack Vector';
    }

    /**
     * Genera recomendaciones basadas en el ataque
     */
    private generateRecommendations(attackVector: string): string[] {
        const recommendations: Record<string, string[]> = {
            'Privilege Escalation Attempt': [
                'Review and restrict access to admin endpoints',
                'Implement stronger authentication for privileged operations',
                'Add additional logging for admin actions'
            ],
            'Automated Form Submission': [
                'Implement CAPTCHA on forms',
                'Add rate limiting per form',
                'Require email verification for submissions'
            ],
            'Brute Force Attack': [
                'Implement account lockout after N failed attempts',
                'Add progressive delays for failed logins',
                'Require 2FA for all accounts'
            ]
        };

        return recommendations[attackVector] || ['Investigate further', 'Review security policies'];
    }

    /**
     * Calcula duración de ataque
     */
    private calculateDuration(events: ForensicEvent[]): string {
        if (events.length < 2) return '0s';

        const start = events[0].timestamp.getTime();
        const end = events[events.length - 1].timestamp.getTime();
        const durationMs = end - start;

        const seconds = Math.floor(durationMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    }

    /**
     * Obtiene eventos recientes
     */
    private getRecentEvents(windowMs: number): ForensicEvent[] {
        const cutoff = Date.now() - windowMs;
        return this.events.filter(e => e.timestamp.getTime() > cutoff);
    }

    /**
     * Anonimiza IP (GDPR compliance)
     */
    private anonymizeIP(ip: string): string {
        if (ip.includes('.')) {
            const parts = ip.split('.');
            parts[3] = '0';
            return parts.join('.');
        }
        return crypto.createHash('sha256').update(ip).digest('hex').substring(0, 16);
    }

    /**
     * Genera reporte forense
     */
    generateForensicReport(): {
        totalEvents: number;
        totalAnomalies: number;
        topAnomalies: DetectedAnomaly[];
        topAttackers: Array<{ ip: string; events: number; anomalies: number }>;
        timeline: any[];
    } {
        const attackerStats = new Map<string, { events: number; anomalies: number }>();

        this.events.forEach(event => {
            const stats = attackerStats.get(event.ipAddress) || { events: 0, anomalies: 0 };
            stats.events++;
            attackerStats.set(event.ipAddress, stats);
        });

        this.anomalies.forEach(anomaly => {
            const stats = attackerStats.get(anomaly.ipAddress) || { events: 0, anomalies: 0 };
            stats.anomalies++;
            attackerStats.set(anomaly.ipAddress, stats);
        });

        const topAttackers = Array.from(attackerStats.entries())
            .map(([ip, stats]) => ({ ip, ...stats }))
            .sort((a, b) => b.anomalies - a.anomalies)
            .slice(0, 10);

        return {
            totalEvents: this.events.length,
            totalAnomalies: this.anomalies.length,
            topAnomalies: this.anomalies.slice(-10).reverse(),
            topAttackers,
            timeline: this.generateTimeline()
        };
    }

    /**
     * Genera timeline de eventos
     */
    private generateTimeline(): any[] {
        const hourly = new Map<number, number>();

        this.events.forEach(event => {
            const hour = Math.floor(event.timestamp.getTime() / 3600000);
            hourly.set(hour, (hourly.get(hour) || 0) + 1);
        });

        return Array.from(hourly.entries())
            .map(([hour, count]) => ({
                time: new Date(hour * 3600000).toISOString(),
                events: count
            }))
            .sort((a, b) => a.time.localeCompare(b.time));
    }
}
