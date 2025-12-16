import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IntegrationConfig } from './entities/integration-config.entity';
import { IntegrationLog } from './entities/integration-log.entity';

@Injectable()
export class IntegrationsService {
    constructor(
        @InjectRepository(IntegrationConfig) private configRepo: Repository<IntegrationConfig>,
        @InjectRepository(IntegrationLog) private logRepo: Repository<IntegrationLog>,
    ) { }

    findAll() { return this.configRepo.find(); }
    createConfig(data: Partial<IntegrationConfig>) { return this.configRepo.save(this.configRepo.create(data)); }

    getLogs() { return this.logRepo.find({ order: { timestamp: 'DESC' }, take: 50 }); }

    async triggerSync(systemName: string) {
        // Mock Sync Logic
        const latency = Math.floor(Math.random() * 500) + 50; // Random latency
        const success = Math.random() > 0.1; // 90% success rate

        const log = this.logRepo.create({
            systemName,
            action: 'MANUAL_SYNC',
            status: success ? 'SUCCESS' : 'FAILURE',
            details: success ? 'Sync completed successfully' : 'Timeout connecting to remote host',
            latencyMs: latency
        });
        await this.logRepo.save(log);

        // Update config status
        const config = await this.configRepo.findOneBy({ systemName });
        if (config) {
            config.lastSyncStatus = success ? 'SUCCESS' : 'ERROR';
            config.lastSyncAt = new Date();
            await this.configRepo.save(config);
        }

        return { success, latency };
    }
}
