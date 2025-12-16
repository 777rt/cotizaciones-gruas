import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { IntegrationsService } from './integrations.service';
import { IntegrationConfig } from './entities/integration-config.entity';

@Controller('integrations')
export class IntegrationsController {
    constructor(private readonly service: IntegrationsService) { }

    @Get('config')
    findAll() { return this.service.findAll(); }

    @Post('config')
    createConfig(@Body() data: Partial<IntegrationConfig>) { return this.service.createConfig(data); }

    @Get('logs')
    getLogs() { return this.service.getLogs(); }

    @Post('trigger/:system')
    triggerSync(@Param('system') system: string) { return this.service.triggerSync(system); }
}
