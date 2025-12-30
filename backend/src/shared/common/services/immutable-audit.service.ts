import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ImmutableAuditLog } from '../entities/immutable-audit-log.entity';
import { createHash } from 'crypto';

/**
 * Servicio de auditoría inmutable para operaciones críticas
 * OWASP ASVS V7.2.1: Logs de auditoría inmutables
 * OWASP ASVS V7.2.2: Protección de integridad de logs
 */
@Injectable()
export class ImmutableAuditService {
    // Hash del último log (para cadena de integridad)
    private lastLogHash: string = '';

    constructor(
        @InjectRepository(ImmutableAuditLog)
        private auditRepository: Repository<ImmutableAuditLog>,
    ) {
        this.initializeChain();
    }

    private async initializeChain(): Promise<void> {
        // Obtener el último log para continuar la cadena
        const logs = await this.auditRepository.find({
            order: { createdAt: 'DESC' },
            take: 1
        });

        const lastLog = logs.length > 0 ? logs[0] : null;
        this.lastLogHash = lastLog?.blockHash || this.generateGenesisHash();
    }

    /**
     * Registra una operación crítica de forma inmutable
     */
    async logCriticalOperation(params: {
        action: string;
        userId: number;
        userName?: string;
        resourceType: string;
        resourceId: string | number;
        changes?: any;
        ipAddress?: string;
        userAgent?: string;
        metadata?: any;
    }): Promise<ImmutableAuditLog> {
        // 1. Crear registro de auditoría
        const auditLog = this.auditRepository.create({
            action: params.action,
            userId: params.userId,
            userName: params.userName || 'Unknown',
            resourceType: params.resourceType,
            resourceId: String(params.resourceId),

            // 🔒 SEGURIDAD: No incluir PII en changes
            changes: this.sanitizePII(params.changes),

            ipAddress: this.anonymizeIP(params.ipAddress),
            userAgent: params.userAgent,
            metadata: params.metadata,

            // Hash del log anterior (blockchain-style)
            previousHash: this.lastLogHash,
        });

        // 2. Calcular hash del bloque actual
        const blockData = this.serializeForHash(auditLog);
        auditLog.blockHash = this.calculateHash(blockData);
        auditLog.immutable = true;

        // 3. Guardar en BD
        const saved = await this.auditRepository.save(auditLog);

        // 4. Actualizar hash para próximo log
        this.lastLogHash = saved.blockHash;

        return saved;
    }

    /**
     * Registra cambio de precio (operación financiera crítica)
     */
    async logPriceChange(params: {
        userId: number;
        userName: string;
        cotizacionId: number;
        oldPrice: number;
        newPrice: number;
        reason?: string;
        ipAddress?: string;
    }): Promise<void> {
        await this.logCriticalOperation({
            action: 'PRICE_CHANGE',
            userId: params.userId,
            userName: params.userName,
            resourceType: 'cotizacion',
            resourceId: params.cotizacionId,
            changes: {
                field: 'precio',
                oldValue: params.oldPrice,
                newValue: params.newPrice,
                reason: params.reason,
                // Calcular diferencia porcentual
                percentChange: ((params.newPrice - params.oldPrice) / params.oldPrice * 100).toFixed(2)
            },
            ipAddress: params.ipAddress,
            metadata: {
                timestamp: new Date().toISOString(),
                critical: true
            }
        });
    }

    /**
     * Registra aplicación de descuento
     */
    async logDiscountApplied(params: {
        userId: number;
        userName: string;
        cotizacionId: number;
        discountPercent: number;
        discountAmount: number;
        reason?: string;
        ipAddress?: string;
    }): Promise<void> {
        await this.logCriticalOperation({
            action: 'DISCOUNT_APPLIED',
            userId: params.userId,
            userName: params.userName,
            resourceType: 'cotizacion',
            resourceId: params.cotizacionId,
            changes: {
                discountPercent: params.discountPercent,
                discountAmount: params.discountAmount,
                reason: params.reason
            },
            ipAddress: params.ipAddress,
            metadata: {
                timestamp: new Date().toISOString(),
                critical: true,
                requiresApproval: params.discountPercent > 15 // Descuentos >15% requieren aprobación
            }
        });
    }

    /**
     * Verifica la integridad de la cadena de auditoría
     */
    async verifyChainIntegrity(): Promise<{
        valid: boolean;
        totalLogs: number;
        brokenLinks: number;
        corruptedLogs: string[];
    }> {
        const logs = await this.auditRepository.find({
            order: { createdAt: 'ASC' }
        });

        let brokenLinks = 0;
        const corruptedLogs: string[] = [];
        let previousHash = this.generateGenesisHash();

        for (const log of logs) {
            // Verificar hash del bloque
            const expectedHash = this.calculateHash(this.serializeForHash(log));
            if (log.blockHash !== expectedHash) {
                corruptedLogs.push(log.id);
            }

            // Verificar enlace con bloque anterior
            if (log.previousHash !== previousHash) {
                brokenLinks++;
            }

            previousHash = log.blockHash;
        }

        return {
            valid: brokenLinks === 0 && corruptedLogs.length === 0,
            totalLogs: logs.length,
            brokenLinks,
            corruptedLogs
        };
    }

    /**
     * Obtiene logs de auditoría con filtros
     */
    async getAuditLogs(filters: {
        userId?: number;
        action?: string;
        resourceType?: string;
        resourceId?: string;
        startDate?: Date;
        endDate?: Date;
        limit?: number;
    }): Promise<ImmutableAuditLog[]> {
        const query = this.auditRepository.createQueryBuilder('log');

        if (filters.userId) {
            query.andWhere('log.userId = :userId', { userId: filters.userId });
        }

        if (filters.action) {
            query.andWhere('log.action = :action', { action: filters.action });
        }

        if (filters.resourceType) {
            query.andWhere('log.resourceType = :resourceType', { resourceType: filters.resourceType });
        }

        if (filters.resourceId) {
            query.andWhere('log.resourceId = :resourceId', { resourceId: filters.resourceId });
        }

        if (filters.startDate) {
            query.andWhere('log.createdAt >= :startDate', { startDate: filters.startDate });
        }

        if (filters.endDate) {
            query.andWhere('log.createdAt <= :endDate', { endDate: filters.endDate });
        }

        query.orderBy('log.createdAt', 'DESC');
        query.limit(filters.limit || 100);

        return query.getMany();
    }

    /**
     * Sanitiza PII de los datos de auditoría
     */
    private sanitizePII(data: any): any {
        if (!data) return data;

        const sanitized = { ...data };
        const piiFields = ['email', 'phone', 'rut', 'direccion', 'password', 'token'];

        piiFields.forEach(field => {
            if (sanitized[field]) {
                // Reemplazar con hash
                sanitized[field] = `[REDACTED_${this.calculateHash(sanitized[field]).substring(0, 8)}]`;
            }
        });

        return sanitized;
    }

    /**
     * Anonimiza IP (GDPR compliance)
     */
    private anonymizeIP(ip?: string): string {
        if (!ip) return 'unknown';

        // IPv4: Remover último octeto
        if (ip.includes('.')) {
            const parts = ip.split('.');
            parts[3] = '0';
            return parts.join('.');
        }

        // IPv6: Remover últimos 80 bits
        if (ip.includes(':')) {
            const parts = ip.split(':');
            return parts.slice(0, 4).join(':') + '::';
        }

        return ip;
    }

    /**
     * Serializa objeto para hashing
     */
    private serializeForHash(log: Partial<ImmutableAuditLog>): string {
        return JSON.stringify({
            action: log.action,
            userId: log.userId,
            resourceType: log.resourceType,
            resourceId: log.resourceId,
            changes: log.changes,
            previousHash: log.previousHash,
            timestamp: log.createdAt?.toISOString()
        });
    }

    /**
     * Calcula SHA-256 hash
     */
    private calculateHash(data: string): string {
        return createHash('sha256').update(data).digest('hex');
    }

    /**
     * Genera hash génesis para iniciar la cadena
     */
    private generateGenesisHash(): string {
        return this.calculateHash('GENESIS_BLOCK_COTIZACIONES_GRUAS_2025');
    }
}
