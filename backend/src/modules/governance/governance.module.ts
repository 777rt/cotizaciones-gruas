import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GovernanceController } from './governance.controller';
import { GovernanceService } from './governance.service';
import { GovernancePolicy } from './entities/governance-policy.entity';

@Module({
    imports: [TypeOrmModule.forFeature([GovernancePolicy])],
    controllers: [GovernanceController],
    providers: [GovernanceService],
    exports: [GovernanceService]
})
export class GovernanceModule { }
