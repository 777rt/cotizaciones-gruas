import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { GovernanceService } from './governance.service';
import { GovernancePolicy } from './entities/governance-policy.entity';

@Controller('governance')
export class GovernanceController {
    constructor(private readonly govService: GovernanceService) { }

    @Get('policies')
    getPolicies() { return this.govService.getPolicies(); }

    @Put('policies/:id')
    updatePolicy(@Param('id') id: string, @Body() data: Partial<GovernancePolicy>) {
        return this.govService.updatePolicy(+id, data);
    }

    @Get('audit-logs')
    getAuditLogs() { return this.govService.getMockAuditLogs(); }

    @Get('roadmap')
    getRoadmapStatus() { return this.govService.getRoadmapStatus(); }
}
