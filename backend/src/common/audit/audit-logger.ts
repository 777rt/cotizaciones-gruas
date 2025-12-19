import { Injectable } from '@nestjs/common';
import { ObservabilityLogger, LogCategory, LogLevel } from '../observability/observability-logger';
import { LoggingModule } from '../observability/dynamic-logging.service';
import { createHash } from 'crypto';

/**
 * Tipos de eventos de auditoría
 */
export enum AuditEventType {
    // Gestión de usuarios
    USER_CREATED = 'USER_CREATED',
    USER_DELETED = 'USER_DELETED',
    USER_UPDATED = 'USER_UPDATED',
    USER_PASSWORD_CHANGED = 'USER_PASSWORD_CHANGED',
    USER_PASSWORD_RESET = 'USER_PASSWORD_RESET',

    // Autenticación
    LOGIN_SUCCESS = 'LOGIN_SUCCESS',
    LOGIN_FAILURE = 'LOGIN_FAILURE',
    LOGOUT = 'LOGOUT',
    SESSION_TIMEOUT = 'SESSION_TIMEOUT',
    SESSION_TERMINATED = 'SESSION_TERMINATED',

    // Validación de credenciales
    CREDENTIAL_VALIDATION_SUCCESS = 'CREDENTIAL_VALIDATION_SUCCESS',
    CREDENTIAL_VALIDATION_FAILURE = 'CREDENTIAL_VALIDATION_FAILURE',

    // Gestión de roles y permisos
    ROLE_CREATED = 'ROLE_CREATED',
    ROLE_DELETED = 'ROLE_DELETED',
    ROLE_UPDATED = 'ROLE_UPDATED',
    ROLE_ASSIGNED = 'ROLE_ASSIGNED',
    ROLE_REVOKED = 'ROLE_REVOKED',
    PERMISSION_GRANTED = 'PERMISSION_GRANTED',
    PERMISSION_REVOKED = 'PERMISSION_REVOKED',

    // Políticas de autenticación
    AUTH_POLICY_CREATED = 'AUTH_POLICY_CREATED',
    AUTH_POLICY_UPDATED = 'AUTH_POLICY_UPDATED',
    AUTH_POLICY_DELETED = 'AUTH_POLICY_DELETED',

    // Configuración financiera (CRÍTICO)
    TARIFF_CREATED = 'TARIFF_CREATED',
    TARIFF_UPDATED = 'TARIFF_UPDATED',
    TARIFF_DELETED = 'TARIFF_DELETED',
    TARIFF_VERSION_PUBLISHED = 'TARIFF_VERSION_PUBLISHED',
    TARIFF_ACTIVATED = 'TARIFF_ACTIVATED',
    TARIFF_DEACTIVATED = 'TARIFF_DEACTIVATED',

    // Credenciales de integración
    ERP_CREDENTIALS_CREATED = 'ERP_CREDENTIALS_CREATED',
    ERP_CREDENTIALS_UPDATED = 'ERP_CREDENTIALS_UPDATED',
    ERP_CREDENTIALS_DELETED = 'ERP_CREDENTIALS_DELETED',
    ERP_CREDENTIALS_ROTATED = 'ERP_CREDENTIALS_ROTATED',

    // Motor de correlación
    CORRELATION_ENGINE_CONFIG_UPDATED = 'CORRELATION_ENGINE_CONFIG_UPDATED',

    // Políticas de auditoría (Meta-auditoría)
    AUDIT_POLICY_CREATED = 'AUDIT_POLICY_CREATED',
    AUDIT_POLICY_UPDATED = 'AUDIT_POLICY_UPDATED',
    AUDIT_POLICY_DELETED = 'AUDIT_POLICY_DELETED',
    AUDIT_LOG_RETENTION_CHANGED = 'AUDIT_LOG_RETENTION_CHANGED',

    // Acceso a datos sensibles
    SENSITIVE_DATA_ACCESSED = 'SENSITIVE_DATA_ACCESSED',
    SENSITIVE_DATA_EXPORTED = 'SENSITIVE_DATA_EXPORTED',

    // Cambios en cotizaciones (Trazabilidad contractual)
    QUOTE_CREATED_AUDIT = 'QUOTE_CREATED_AUDIT',
    QUOTE_UPDATED_AUDIT = 'QUOTE_UPDATED_AUDIT',
    QUOTE_DELETED_AUDIT = 'QUOTE_DELETED_AUDIT',
    QUOTE_APPROVED_AUDIT = 'QUOTE_APPROVED_AUDIT',
    QUOTE_REJECTED_AUDIT = 'QUOTE_REJECTED_AUDIT',
}

/**
 * Evento de auditoría inmutable
 */
export interface AuditEvent {
    // Identificación
    auditId: string;                      // UUID único del evento
    eventType: AuditEventType;            // Tipo de evento
    timestamp: Date;                      // Timestamp del evento

    // Actor (quién realizó la acción)
    actor: {
        userId: number;
        userName: string;
        userEmail: string;
        userRole: string;
        ipAddress: string;
        userAgent: string;
        sessionId: string;
    };

    // Objetivo (qué fue afectado)
    target: {
        resourceType: string;             // 'user', 'role', 'tariff', etc.
        resourceId: string | number;
        resourceName?: string;
    };

    // Cambios realizados
    changes?: {
        before: any;                      // Estado anterior
        after: any;                       // Estado nuevo
        diff: any;                        // Diferencias
    };

    // Contexto adicional
    context?: {
        reason?: string;                  // Razón del cambio
        approvedBy?: string;              // Aprobador (si aplica)
        ticketId?: string;                // Ticket de change management
    };

    // Inmutabilidad
    immutable: {
        hash: string;                     // Hash del evento completo
        previousHash?: string;            // Hash del evento anterior (blockchain-like)
        signature?: string;               // Firma digital (opcional)
    };

    // Cumplimiento
    compliance: {
        retentionYears: number;           // Años de retención requeridos
        regulatoryFramework: string[];    // Marcos regulatorios aplicables
        isContractuallyRelevant: boolean; // Si es relevante para defensa contractual
    };
}

/**
 * Evento de auditoría de tarifa (Trazabilidad contractual)
 */
export interface TariffAuditEvent {
    tariffVersionId: number;              // ID de versión de tarifa
    tariffName: string;                   // Nombre de la tarifa
    tariffHash: string;                   // Hash SHA-256 de la tarifa completa
    productSpecHash: string;              // Hash de especificaciones del producto
    effectiveDate: Date;                  // Fecha de vigencia
    expirationDate?: Date;                // Fecha de expiración

    // Cambios específicos
    changes: {
        field: string;
        oldValue: any;
        newValue: any;
        changeReason: string;
    }[];

    // Aprobación
    approval: {
        approvedBy: string;
        approvalDate: Date;
        approvalTicket: string;
    };
}

/**
 * Logger especializado para Auditoría
 * 
 * Genera logs INMUTABLES para cumplimiento normativo y defensa contractual.
 * Todos los eventos son registrados con máxima severidad y retención extendida.
 */
@Injectable()
export class AuditLogger {
    private readonly logger: ObservabilityLogger;
    private previousHash: string = '';

    constructor() {
        this.logger = new ObservabilityLogger(
            'audit-logger',
            LoggingModule.OBSERVABILITY
        );
    }

    /**
     * Log de evento de auditoría inmutable
     */
    logAuditEvent(event: Omit<AuditEvent, 'auditId' | 'timestamp' | 'immutable'>): void {
        const auditId = this.generateAuditId();
        const timestamp = new Date();

        // Calcular hash del evento
        const eventHash = this.calculateEventHash({
            ...event,
            auditId,
            timestamp,
        });

        const auditEvent: AuditEvent = {
            ...event,
            auditId,
            timestamp,
            immutable: {
                hash: eventHash,
                previousHash: this.previousHash || undefined,
            },
        };

        // Actualizar hash anterior para siguiente evento (blockchain-like)
        this.previousHash = eventHash;

        // Log con máxima severidad (NOTICE) para auditoría
        this.logger.log(
            LogLevel.NOTICE,
            `AUDIT: ${event.eventType} by ${event.actor.userName}`,
            LogCategory.AUDIT,
            {
                eventType: event.eventType,
                audit: auditEvent,
                immutable: true,
                retention: {
                    years: event.compliance.retentionYears,
                    deleteAfter: this.calculateRetentionDate(event.compliance.retentionYears),
                },
                compliance: event.compliance,
            }
        );
    }

    /**
     * Log de creación de usuario
     */
    logUserCreated(
        actor: AuditEvent['actor'],
        newUser: { id: number; name: string; email: string; role: string }
    ): void {
        this.logAuditEvent({
            eventType: AuditEventType.USER_CREATED,
            actor,
            target: {
                resourceType: 'user',
                resourceId: newUser.id,
                resourceName: newUser.name,
            },
            changes: {
                before: null,
                after: newUser,
                diff: newUser,
            },
            compliance: {
                retentionYears: 7,
                regulatoryFramework: ['GDPR', 'SOC2'],
                isContractuallyRelevant: false,
            },
        });
    }

    /**
     * Log de inicio de sesión exitoso
     */
    logLoginSuccess(
        userId: number,
        userName: string,
        userEmail: string,
        userRole: string,
        ipAddress: string,
        userAgent: string,
        sessionId: string
    ): void {
        this.logAuditEvent({
            eventType: AuditEventType.LOGIN_SUCCESS,
            actor: {
                userId,
                userName,
                userEmail,
                userRole,
                ipAddress,
                userAgent,
                sessionId,
            },
            target: {
                resourceType: 'session',
                resourceId: sessionId,
            },
            compliance: {
                retentionYears: 3,
                regulatoryFramework: ['SOC2', 'ISO27001'],
                isContractuallyRelevant: false,
            },
        });
    }

    /**
     * Log de inicio de sesión fallido
     */
    logLoginFailure(
        attemptedUsername: string,
        ipAddress: string,
        userAgent: string,
        failureReason: string
    ): void {
        this.logAuditEvent({
            eventType: AuditEventType.LOGIN_FAILURE,
            actor: {
                userId: 0,
                userName: attemptedUsername,
                userEmail: 'unknown',
                userRole: 'unknown',
                ipAddress,
                userAgent,
                sessionId: 'N/A',
            },
            target: {
                resourceType: 'authentication',
                resourceId: 'login',
            },
            context: {
                reason: failureReason,
            },
            compliance: {
                retentionYears: 3,
                regulatoryFramework: ['SOC2', 'ISO27001'],
                isContractuallyRelevant: false,
            },
        });
    }

    /**
     * Log de cambio de rol
     */
    logRoleChanged(
        actor: AuditEvent['actor'],
        targetUser: { id: number; name: string },
        oldRole: string,
        newRole: string,
        reason: string
    ): void {
        this.logAuditEvent({
            eventType: AuditEventType.ROLE_ASSIGNED,
            actor,
            target: {
                resourceType: 'user',
                resourceId: targetUser.id,
                resourceName: targetUser.name,
            },
            changes: {
                before: { role: oldRole },
                after: { role: newRole },
                diff: { role: { from: oldRole, to: newRole } },
            },
            context: {
                reason,
            },
            compliance: {
                retentionYears: 7,
                regulatoryFramework: ['SOC2', 'ISO27001'],
                isContractuallyRelevant: false,
            },
        });
    }

    /**
     * Log de creación/actualización de tarifa (CRÍTICO - Trazabilidad contractual)
     */
    logTariffChange(
        actor: AuditEvent['actor'],
        tariffAudit: TariffAuditEvent,
        eventType: AuditEventType
    ): void {
        this.logAuditEvent({
            eventType,
            actor,
            target: {
                resourceType: 'tariff',
                resourceId: tariffAudit.tariffVersionId,
                resourceName: tariffAudit.tariffName,
            },
            changes: {
                before: tariffAudit.changes.map(c => ({ [c.field]: c.oldValue })),
                after: tariffAudit.changes.map(c => ({ [c.field]: c.newValue })),
                diff: tariffAudit.changes,
            },
            context: {
                reason: tariffAudit.changes[0]?.changeReason,
                approvedBy: tariffAudit.approval.approvedBy,
                ticketId: tariffAudit.approval.approvalTicket,
            },
            compliance: {
                retentionYears: 10,  // Retención extendida para defensa contractual
                regulatoryFramework: ['CONTRACTUAL', 'FINANCIAL_AUDIT'],
                isContractuallyRelevant: true,  // CRÍTICO
            },
        });

        // Log adicional con hash de tarifa para verificación
        this.logger.notice(
            `Tarifa ${tariffAudit.tariffName} v${tariffAudit.tariffVersionId} - Hash: ${tariffAudit.tariffHash}`,
            LogCategory.AUDIT,
            {
                eventType: 'TARIFF_HASH_RECORDED',
                tariff: {
                    versionId: tariffAudit.tariffVersionId,
                    name: tariffAudit.tariffName,
                    tariffHash: tariffAudit.tariffHash,
                    productSpecHash: tariffAudit.productSpecHash,
                    effectiveDate: tariffAudit.effectiveDate,
                    expirationDate: tariffAudit.expirationDate,
                },
                immutable: true,
                contractualDefense: {
                    canDefendDispute: true,
                    hashVerifiable: true,
                    retentionYears: 10,
                },
            }
        );
    }

    /**
     * Log de cotización con trazabilidad contractual
     */
    logQuoteAudit(
        quoteId: number,
        quoteNumber: string,
        tariffVersionId: number,
        tariffHash: string,
        productSpecHash: string,
        actor: AuditEvent['actor'],
        eventType: AuditEventType
    ): void {
        this.logAuditEvent({
            eventType,
            actor,
            target: {
                resourceType: 'quote',
                resourceId: quoteId,
                resourceName: quoteNumber,
            },
            compliance: {
                retentionYears: 10,
                regulatoryFramework: ['CONTRACTUAL', 'FINANCIAL_AUDIT'],
                isContractuallyRelevant: true,
            },
        });

        // Log adicional con hashes para defensa contractual
        this.logger.notice(
            `Cotización ${quoteNumber} - Trazabilidad contractual registrada`,
            LogCategory.AUDIT,
            {
                eventType: 'QUOTE_CONTRACTUAL_TRACEABILITY',
                quote: {
                    id: quoteId,
                    number: quoteNumber,
                    tariffVersionId,
                    tariffHash,
                    productSpecHash,
                },
                immutable: true,
                contractualDefense: {
                    canDefendDispute: true,
                    tariffVersionVerifiable: true,
                    productSpecVerifiable: true,
                    retentionYears: 10,
                    legalNote: 'Este registro puede ser usado para defender la cotización ante disputas contractuales',
                },
            }
        );
    }

    /**
     * Log de cambio en credenciales de ERP
     */
    logErpCredentialsChange(
        actor: AuditEvent['actor'],
        erpSystem: string,
        eventType: AuditEventType
    ): void {
        this.logAuditEvent({
            eventType,
            actor,
            target: {
                resourceType: 'erp_credentials',
                resourceId: erpSystem,
                resourceName: erpSystem,
            },
            compliance: {
                retentionYears: 7,
                regulatoryFramework: ['SOC2', 'ISO27001'],
                isContractuallyRelevant: false,
            },
        });
    }

    /**
     * Log de cambio en política de auditoría (Meta-auditoría)
     */
    logAuditPolicyChange(
        actor: AuditEvent['actor'],
        policyName: string,
        oldValue: any,
        newValue: any
    ): void {
        this.logAuditEvent({
            eventType: AuditEventType.AUDIT_POLICY_UPDATED,
            actor,
            target: {
                resourceType: 'audit_policy',
                resourceId: policyName,
                resourceName: policyName,
            },
            changes: {
                before: oldValue,
                after: newValue,
                diff: { from: oldValue, to: newValue },
            },
            compliance: {
                retentionYears: 10,  // Retención permanente para meta-auditoría
                regulatoryFramework: ['SOC2', 'ISO27001', 'AUDIT_TRAIL'],
                isContractuallyRelevant: true,
            },
        });
    }

    /**
     * Genera ID único de auditoría
     */
    private generateAuditId(): string {
        return `AUDIT-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
    }

    /**
     * Calcula hash del evento para inmutabilidad
     */
    private calculateEventHash(event: any): string {
        const eventString = JSON.stringify(event, Object.keys(event).sort());
        return createHash('sha256').update(eventString).digest('hex');
    }

    /**
     * Calcula fecha de retención
     */
    private calculateRetentionDate(years: number): Date {
        const date = new Date();
        date.setFullYear(date.getFullYear() + years);
        return date;
    }

    /**
     * Calcula hash de tarifa completa
     */
    calculateTariffHash(tariff: any): string {
        const tariffString = JSON.stringify(tariff, Object.keys(tariff).sort());
        return createHash('sha256').update(tariffString).digest('hex');
    }

    /**
     * Calcula hash de especificaciones de producto
     */
    calculateProductSpecHash(productSpec: any): string {
        const specString = JSON.stringify(productSpec, Object.keys(productSpec).sort());
        return createHash('sha256').update(specString).digest('hex');
    }
}

/**
 * Instancia singleton global
 */
export const auditLogger = new AuditLogger();
