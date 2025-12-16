import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { IntegrationConfig } from './entities/integration-config.entity';
import { IntegrationLog } from './entities/integration-log.entity';

@Module({
    imports: [TypeOrmModule.forFeature([IntegrationConfig, IntegrationLog])],
    controllers: [IntegrationsController],
    providers: [IntegrationsService],
    exports: [IntegrationsService]
})
export class IntegrationsModule { }
