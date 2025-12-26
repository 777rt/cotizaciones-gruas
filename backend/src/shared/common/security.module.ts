import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Servicios de seguridad
import { EncryptionService } from './services/encryption.service';
import { FormalPricingEngine } from './services/formal-pricing-engine.service';
import { PostQuantumCryptoService, QuantumTransitionService } from './services/post-quantum-crypto.service';
import { HoneyTokenService, HoneypotEndpointService, RandomizedFrictionService } from './services/honey-token.service';
import { ForensicObservabilityService } from './services/forensic-observability.service';
import { DynamicSecretManagementService } from './services/dynamic-secret-management.service';
import { ZeroKnowledgeProcessor } from './services/zero-knowledge-processor.service';
import {
    CurrencyServiceChaosTest,
    DatabaseChaosTest,
    MemoryChaosTest,
    ChaosEngineeringOrchestrator
} from './services/chaos-engineering.service';
import { ImmutableAuditService } from './services/immutable-audit.service';

// Guards
import { ReplayProtectionGuard } from './guards/replay-protection.guard';
import { BotProtectionGuard } from './guards/bot-protection.guard';

// Interceptors
import { SideChannelProtectionInterceptor } from './interceptors/side-channel-protection.interceptor';

// Controllers
import { SecurityAdminController } from './security-admin.controller';

// Entidades
import { RequestNonce } from './entities/request-nonce.entity';
import { BotDetectionLog } from './entities/bot-detection-log.entity';
import { ImmutableAuditLog } from './entities/immutable-audit-log.entity';

/**
 * Módulo global de seguridad avanzada
 * Integra todas las capas de protección: Fase 1, 2, 3 y Global
 */
@Global()
@Module({
    imports: [
        TypeOrmModule.forFeature([
            RequestNonce,
            BotDetectionLog,
            ImmutableAuditLog
        ])
    ],
    providers: [
        // Servicios core
        EncryptionService,
        FormalPricingEngine,
        ImmutableAuditService,

        // Post-Quantum Crypto
        PostQuantumCryptoService,
        QuantumTransitionService,

        // Defensa activa
        HoneyTokenService,
        HoneypotEndpointService,
        RandomizedFrictionService,

        // Observabilidad
        ForensicObservabilityService,

        // Gestión de secretos
        DynamicSecretManagementService,

        // Zero-Knowledge
        ZeroKnowledgeProcessor,

        // Chaos Engineering
        CurrencyServiceChaosTest,
        DatabaseChaosTest,
        MemoryChaosTest,
        ChaosEngineeringOrchestrator,

        // Guards
        ReplayProtectionGuard,
        BotProtectionGuard,

        // Interceptors
        SideChannelProtectionInterceptor,
    ],
    controllers: [
        // 🔒 SEGURIDAD: Controlador de administración
        SecurityAdminController
    ],
    exports: [
        // Exportar para uso en otros módulos
        EncryptionService,
        FormalPricingEngine,
        ImmutableAuditService,
        PostQuantumCryptoService,
        HoneyTokenService,
        ForensicObservabilityService,
        DynamicSecretManagementService,
        ZeroKnowledgeProcessor,
        ChaosEngineeringOrchestrator,
        ReplayProtectionGuard,
        BotProtectionGuard,
        SideChannelProtectionInterceptor,
    ]
})
export class SecurityModule { }
