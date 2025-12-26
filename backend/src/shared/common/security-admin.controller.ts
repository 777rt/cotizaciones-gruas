import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../modules/auth/guards/jwt-auth.guard';

// Servicios de seguridad
import { HoneyTokenService } from './services/honey-token.service';
import { ForensicObservabilityService } from './services/forensic-observability.service';
import { DynamicSecretManagementService } from './services/dynamic-secret-management.service';
import { ChaosEngineeringOrchestrator } from './services/chaos-engineering.service';
import { PostQuantumCryptoService } from './services/post-quantum-crypto.service';
import { ImmutableAuditService } from './services/immutable-audit.service';

/**
 * Controlador de administración de seguridad
 * Endpoints para monitorear y gestionar todas las capas de seguridad
 */
@ApiTags('Security Admin')
@Controller('api/v1/security-admin')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SecurityAdminController {
    constructor(
        private honeyTokenService: HoneyTokenService,
        private forensicService: ForensicObservabilityService,
        private secretsService: DynamicSecretManagementService,
        private chaosService: ChaosEngineeringOrchestrator,
        private pqcService: PostQuantumCryptoService,
        private auditService: ImmutableAuditService,
    ) { }

    /**
     * Dashboard de seguridad
     */
    @Get('dashboard')
    @ApiOperation({ summary: 'Obtener dashboard de seguridad' })
    async getSecurityDashboard() {
        const [
            honeyTokenStats,
            forensicReport,
            secretsStats,
            auditIntegrity
        ] = await Promise.all([
            this.honeyTokenService.getStatistics(),
            this.forensicService.generateForensicReport(),
            this.secretsService.getStatistics(),
            this.auditService.verifyChainIntegrity()
        ]);

        return {
            status: 'operational',
            timestamp: new Date().toISOString(),
            security: {
                honeyTokens: honeyTokenStats,
                forensics: {
                    totalEvents: forensicReport.totalEvents,
                    totalAnomalies: forensicReport.totalAnomalies,
                    topAttackers: forensicReport.topAttackers.slice(0, 5)
                },
                secrets: secretsStats,
                auditIntegrity: {
                    valid: auditIntegrity.valid,
                    totalLogs: auditIntegrity.totalLogs,
                    issues: auditIntegrity.brokenLinks + auditIntegrity.corruptedLogs.length
                }
            },
            recommendations: this.generateRecommendations({
                honeyTokenStats,
                forensicReport,
                secretsStats,
                auditIntegrity
            })
        };
    }

    /**
     * Alertas de honey-tokens
     */
    @Get('honey-tokens/alerts')
    @ApiOperation({ summary: 'Obtener alertas de honey-tokens' })
    getHoneyTokenAlerts() {
        return {
            alerts: this.honeyTokenService.getRecentAlerts(50),
            statistics: this.honeyTokenService.getStatistics()
        };
    }

    /**
     * Reporte forense
     */
    @Get('forensics/report')
    @ApiOperation({ summary: 'Obtener reporte forense completo' })
    async getForensicReport() {
        return this.forensicService.generateForensicReport();
    }

    /**
     * Ejecutar experimentos de chaos
     */
    @Post('chaos/run-experiments')
    @ApiOperation({ summary: 'Ejecutar experimentos de chaos engineering' })
    async runChaosExperiments() {
        return await this.chaosService.runChaosExperiments();
    }

    /**
     * Estado de preparación cuántica
     */
    @Get('quantum/readiness')
    @ApiOperation({ summary: 'Obtener estado de preparación post-cuántica' })
    getQuantumReadiness() {
        return this.pqcService.generateQuantumReadinessReport();
    }

    /**
     * Verificar integridad de auditoría
     */
    @Get('audit/verify-integrity')
    @ApiOperation({ summary: 'Verificar integridad de la cadena de auditoría' })
    async verifyAuditIntegrity() {
        return await this.auditService.verifyChainIntegrity();
    }

    /**
     * Estadísticas de secretos
     */
    @Get('secrets/statistics')
    @ApiOperation({ summary: 'Obtener estadísticas de gestión de secretos' })
    getSecretsStatistics() {
        return this.secretsService.getStatistics();
    }

    /**
     * Reporte de auditoría de secretos
     */
    @Get('secrets/audit')
    @ApiOperation({ summary: 'Obtener reporte de auditoría de secretos' })
    getSecretsAudit() {
        return this.secretsService.generateAuditReport();
    }

    /**
     * Genera recomendaciones basadas en el estado de seguridad
     */
    private generateRecommendations(data: any): string[] {
        const recommendations: string[] = [];

        // Honey-tokens
        if (data.honeyTokenStats.totalAlerts > 10) {
            recommendations.push('⚠️  Alto número de honey-tokens activados. Revisar logs de seguridad.');
        }

        // Forensics
        if (data.forensicReport.totalAnomalies > 5) {
            recommendations.push('🚨 Anomalías detectadas. Investigar patrones de ataque.');
        }

        // Secrets
        if (data.secretsStats.expiringSoon > 0) {
            recommendations.push(`🔑 ${data.secretsStats.expiringSoon} secreto(s) expirando pronto. Planificar rotación.`);
        }

        // Audit
        if (!data.auditIntegrity.valid) {
            recommendations.push('❌ Integridad de auditoría comprometida. Investigar inmediatamente.');
        }

        if (recommendations.length === 0) {
            recommendations.push('✅ Todos los sistemas de seguridad operando normalmente.');
        }

        return recommendations;
    }
}
