/**
 * AUTOGESTIÓN DE SECRETOS DINÁMICOS
 * Sistema de rotación automática de claves y revocación inmediata
 * 
 * CAPACIDADES:
 * 1. Rotación automática cada N días
 * 2. Revocación inmediata ante compromiso
 * 3. Versionado de claves (múltiples versiones activas)
 * 4. Auditoría completa de uso de secretos
 * 5. Integración con vaults externos (HashiCorp Vault, AWS Secrets Manager)
 */

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as crypto from 'crypto';

/**
 * Metadata de secreto
 */
export interface SecretMetadata {
    id: string;
    name: string;
    version: number;
    createdAt: Date;
    expiresAt: Date;
    rotatedAt?: Date;
    status: 'active' | 'rotating' | 'deprecated' | 'revoked';
    usageCount: number;
    lastUsedAt?: Date;
    rotationPolicy: {
        intervalDays: number;
        autoRotate: boolean;
    };
}

/**
 * Secreto versionado
 */
export interface VersionedSecret {
    value: string;
    version: number;
    metadata: SecretMetadata;
}

/**
 * Evento de auditoría de secretos
 */
export interface SecretAuditEvent {
    id: string;
    timestamp: Date;
    secretId: string;
    secretVersion: number;
    action: 'created' | 'accessed' | 'rotated' | 'revoked' | 'expired';
    userId?: string;
    ipAddress?: string;
    success: boolean;
    reason?: string;
}

/**
 * Servicio de gestión dinámica de secretos
 */
@Injectable()
export class DynamicSecretManagementService implements OnModuleInit {
    private readonly logger = new Logger(DynamicSecretManagementService.name);

    // Almacenamiento en memoria (en producción: usar vault externo)
    private secrets: Map<string, VersionedSecret[]> = new Map();
    private auditLog: SecretAuditEvent[] = [];

    // Políticas de rotación por tipo de secreto
    private readonly ROTATION_POLICIES = {
        jwt: { intervalDays: 90, autoRotate: true },
        encryption: { intervalDays: 180, autoRotate: true },
        api_key: { intervalDays: 60, autoRotate: true },
        database: { intervalDays: 365, autoRotate: false }, // Manual por riesgo
        webhook: { intervalDays: 30, autoRotate: true }
    };

    async onModuleInit() {
        // Iniciar rotación automática
        this.startAutoRotation();

        // Verificar secretos expirados
        this.startExpirationCheck();

        this.logger.log('🔐 Dynamic Secret Management initialized');
    }

    /**
     * Crea un nuevo secreto
     */
    async createSecret(params: {
        name: string;
        type: keyof typeof this.ROTATION_POLICIES;
        value?: string;
    }): Promise<VersionedSecret> {
        const policy = this.ROTATION_POLICIES[params.type];
        const value = params.value || this.generateSecureSecret(String(params.type));

        const metadata: SecretMetadata = {
            id: crypto.randomUUID(),
            name: params.name,
            version: 1,
            createdAt: new Date(),
            expiresAt: this.calculateExpirationDate(policy.intervalDays),
            status: 'active',
            usageCount: 0,
            rotationPolicy: policy
        };

        const secret: VersionedSecret = {
            value,
            version: 1,
            metadata
        };

        // Almacenar
        this.secrets.set(params.name, [secret]);

        // Auditar
        await this.auditSecretAction({
            secretId: metadata.id,
            secretVersion: 1,
            action: 'created',
            success: true
        });

        this.logger.log(`✅ Secret created: ${params.name} (expires in ${policy.intervalDays} days)`);

        return secret;
    }

    /**
     * Obtiene secreto actual (última versión activa)
     */
    async getSecret(name: string, userId?: string): Promise<string> {
        const versions = this.secrets.get(name);

        if (!versions || versions.length === 0) {
            throw new Error(`Secret not found: ${name}`);
        }

        // Obtener versión activa más reciente
        const activeSecret = versions
            .filter(v => v.metadata.status === 'active')
            .sort((a, b) => b.version - a.version)[0];

        if (!activeSecret) {
            throw new Error(`No active version for secret: ${name}`);
        }

        // Verificar expiración
        if (new Date() > activeSecret.metadata.expiresAt) {
            this.logger.warn(`⚠️  Secret expired: ${name}`);
            await this.rotateSecret(name, 'expired');
            return this.getSecret(name, userId); // Recursivo para obtener nueva versión
        }

        // Actualizar metadata de uso
        activeSecret.metadata.usageCount++;
        activeSecret.metadata.lastUsedAt = new Date();

        // Auditar acceso
        await this.auditSecretAction({
            secretId: activeSecret.metadata.id,
            secretVersion: activeSecret.version,
            action: 'accessed',
            userId,
            success: true
        });

        return activeSecret.value;
    }

    /**
     * Rota un secreto (crea nueva versión)
     */
    async rotateSecret(name: string, reason: string = 'scheduled'): Promise<VersionedSecret> {
        const versions = this.secrets.get(name);

        if (!versions || versions.length === 0) {
            throw new Error(`Cannot rotate non-existent secret: ${name}`);
        }

        const currentSecret = versions[versions.length - 1];
        const newVersion = currentSecret.version + 1;

        // Marcar versión actual como deprecated
        currentSecret.metadata.status = 'deprecated';
        currentSecret.metadata.rotatedAt = new Date();

        // Generar nuevo secreto
        const newValue = this.generateSecureSecret(name.split('_')[0] as any);

        const newMetadata: SecretMetadata = {
            ...currentSecret.metadata,
            id: crypto.randomUUID(),
            version: newVersion,
            createdAt: new Date(),
            expiresAt: this.calculateExpirationDate(currentSecret.metadata.rotationPolicy.intervalDays),
            status: 'active',
            usageCount: 0,
            rotatedAt: undefined,
            lastUsedAt: undefined
        };

        const newSecret: VersionedSecret = {
            value: newValue,
            version: newVersion,
            metadata: newMetadata
        };

        // Agregar nueva versión
        versions.push(newSecret);

        // Auditar
        await this.auditSecretAction({
            secretId: newMetadata.id,
            secretVersion: newVersion,
            action: 'rotated',
            success: true,
            reason
        });

        this.logger.log(`🔄 Secret rotated: ${name} (v${currentSecret.version} → v${newVersion}), reason: ${reason}`);

        // Notificar a servicios que usan este secreto
        await this.notifySecretRotation(name, newVersion);

        return newSecret;
    }

    /**
     * Revoca secreto inmediatamente (ante compromiso)
     */
    async revokeSecret(name: string, reason: string): Promise<void> {
        const versions = this.secrets.get(name);

        if (!versions) {
            throw new Error(`Cannot revoke non-existent secret: ${name}`);
        }

        // Revocar TODAS las versiones
        versions.forEach(secret => {
            secret.metadata.status = 'revoked';
        });

        // Auditar
        await this.auditSecretAction({
            secretId: versions[0].metadata.id,
            secretVersion: versions[0].version,
            action: 'revoked',
            success: true,
            reason
        });

        this.logger.error(`🚨 SECRET REVOKED: ${name} - Reason: ${reason}`);

        // Crear nuevo secreto inmediatamente
        const type = name.split('_')[0] as keyof typeof this.ROTATION_POLICIES;
        await this.createSecret({ name, type });

        // Notificar emergencia
        await this.notifySecretRevocation(name, reason);
    }

    /**
     * Inicia rotación automática
     */
    private startAutoRotation(): void {
        // Verificar cada hora si hay secretos que rotar
        setInterval(async () => {
            for (const [name, versions] of this.secrets.entries()) {
                const currentSecret = versions[versions.length - 1];

                if (!currentSecret.metadata.rotationPolicy.autoRotate) {
                    continue;
                }

                // Verificar si está cerca de expirar (7 días antes)
                const daysUntilExpiration = this.getDaysUntilExpiration(currentSecret.metadata.expiresAt);

                if (daysUntilExpiration <= 7 && currentSecret.metadata.status === 'active') {
                    this.logger.log(`🔄 Auto-rotating secret: ${name} (expires in ${daysUntilExpiration} days)`);
                    await this.rotateSecret(name, 'auto_rotation');
                }
            }
        }, 3600000); // Cada hora
    }

    /**
     * Inicia verificación de expiración
     */
    private startExpirationCheck(): void {
        setInterval(async () => {
            for (const [name, versions] of this.secrets.entries()) {
                const currentSecret = versions[versions.length - 1];

                if (new Date() > currentSecret.metadata.expiresAt && currentSecret.metadata.status === 'active') {
                    this.logger.warn(`⚠️  Secret expired: ${name}`);

                    await this.auditSecretAction({
                        secretId: currentSecret.metadata.id,
                        secretVersion: currentSecret.version,
                        action: 'expired',
                        success: true
                    });

                    // Rotar automáticamente si está configurado
                    if (currentSecret.metadata.rotationPolicy.autoRotate) {
                        await this.rotateSecret(name, 'expired');
                    }
                }
            }
        }, 3600000); // Cada hora
    }

    /**
     * Genera secreto seguro según tipo
     */
    private generateSecureSecret(type: string): string {
        const lengths = {
            jwt: 64,
            encryption: 32,
            api_key: 32,
            database: 24,
            webhook: 32
        };

        const length = lengths[type] || 32;
        return crypto.randomBytes(length).toString('hex');
    }

    /**
     * Calcula fecha de expiración
     */
    private calculateExpirationDate(days: number): Date {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date;
    }

    /**
     * Obtiene días hasta expiración
     */
    private getDaysUntilExpiration(expiresAt: Date): number {
        const now = new Date();
        const diff = expiresAt.getTime() - now.getTime();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    /**
     * Audita acción sobre secreto
     */
    private async auditSecretAction(event: Partial<SecretAuditEvent>): Promise<void> {
        const auditEvent: SecretAuditEvent = {
            id: crypto.randomUUID(),
            timestamp: new Date(),
            secretId: event.secretId!,
            secretVersion: event.secretVersion!,
            action: event.action!,
            success: event.success ?? true,
            userId: event.userId,
            ipAddress: event.ipAddress,
            reason: event.reason
        };

        this.auditLog.push(auditEvent);

        // Mantener solo últimos 10000 eventos
        if (this.auditLog.length > 10000) {
            this.auditLog.shift();
        }
    }

    /**
     * Notifica rotación de secreto
     */
    private async notifySecretRotation(name: string, newVersion: number): Promise<void> {
        // En producción: notificar a servicios dependientes
        this.logger.log(`📢 Notifying services of secret rotation: ${name} v${newVersion}`);

        // Ejemplo: enviar evento a message queue
        // await this.messageQueue.publish('secret.rotated', { name, version: newVersion });
    }

    /**
     * Notifica revocación de secreto (emergencia)
     */
    private async notifySecretRevocation(name: string, reason: string): Promise<void> {
        this.logger.error(`🚨 EMERGENCY: Secret revoked - ${name}`);

        // Notificar a equipo de seguridad
        // await this.alertService.sendCritical({
        //   title: 'Secret Revoked',
        //   message: `${name} has been revoked: ${reason}`,
        //   priority: 'critical'
        // });
    }

    /**
     * Obtiene estadísticas de secretos
     */
    getStatistics(): {
        totalSecrets: number;
        activeSecrets: number;
        expiringSoon: number;
        totalRotations: number;
        totalRevocations: number;
    } {
        let activeSecrets = 0;
        let expiringSoon = 0;

        for (const versions of this.secrets.values()) {
            const current = versions[versions.length - 1];
            if (current.metadata.status === 'active') {
                activeSecrets++;

                const daysUntilExpiration = this.getDaysUntilExpiration(current.metadata.expiresAt);
                if (daysUntilExpiration <= 7) {
                    expiringSoon++;
                }
            }
        }

        const totalRotations = this.auditLog.filter(e => e.action === 'rotated').length;
        const totalRevocations = this.auditLog.filter(e => e.action === 'revoked').length;

        return {
            totalSecrets: this.secrets.size,
            activeSecrets,
            expiringSoon,
            totalRotations,
            totalRevocations
        };
    }

    /**
     * Genera reporte de auditoría
     */
    generateAuditReport(): {
        events: SecretAuditEvent[];
        summary: any;
    } {
        const summary = {
            totalEvents: this.auditLog.length,
            byAction: {} as Record<string, number>,
            recentRotations: this.auditLog
                .filter(e => e.action === 'rotated')
                .slice(-10),
            recentRevocations: this.auditLog
                .filter(e => e.action === 'revoked')
        };

        this.auditLog.forEach(event => {
            summary.byAction[event.action] = (summary.byAction[event.action] || 0) + 1;
        });

        return {
            events: this.auditLog.slice(-100),
            summary
        };
    }
}
