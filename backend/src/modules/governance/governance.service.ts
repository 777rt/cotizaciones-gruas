import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GovernancePolicy } from './entities/governance-policy.entity';

@Injectable()
export class GovernanceService implements OnModuleInit {
    constructor(
        @InjectRepository(GovernancePolicy)
        private policyRepo: Repository<GovernancePolicy>,
    ) { }

    async onModuleInit() {
        if (await this.policyRepo.count() === 0) {
            await this.policyRepo.save([
                { actionName: 'CHANGE_BASE_PRICE', requiresApproval: true, approverRole: 'FINANCE_MANAGER', auditEnabled: true },
                { actionName: 'APPROVE_CONTRACT_B2B', requiresApproval: true, approverRole: 'SALES_DIRECTOR', auditEnabled: true },
                { actionName: 'DELETE_ASSET', requiresApproval: true, approverRole: 'OPS_MANAGER', auditEnabled: true },
                { actionName: 'UPDATE_SYSTEM_CONFIG', requiresApproval: false, approverRole: 'ADMIN', auditEnabled: true },
            ]);
        }
    }

    getPolicies() { return this.policyRepo.find(); }

    updatePolicy(id: number, data: Partial<GovernancePolicy>) {
        return this.policyRepo.update(id, data);
    }

    // MOCK LOGIC for Demo
    getMockAuditLogs() {
        return [
            { id: 101, action: 'UPDATE_PRICE', user: 'admin@gruas.cl', details: 'Changed Hourly Rate from 45000 to 48000', timestamp: new Date(Date.now() - 3600000) },
            { id: 102, action: 'SYNC_ERP', user: 'system', details: 'Auto-sync inventory completed', timestamp: new Date(Date.now() - 7200000) },
            { id: 103, action: 'CREATE_USER', user: 'hr@gruas.cl', details: 'Added new operator user', timestamp: new Date(Date.now() - 86400000) },
        ];
    }

    getRoadmapStatus() {
        // Logic to determine maturity
        return {
            phase1: { name: 'Digitalización & Costeo Base', status: 'COMPLETED', progress: 100 },
            phase2: { name: 'Integración Logística ERP', status: 'IN_PROGRESS', progress: 65 },
            phase3: { name: 'Optimización Comercial & AI', status: 'PENDING', progress: 20 },
            overallHealth: 'GOOD'
        };
    }
}
