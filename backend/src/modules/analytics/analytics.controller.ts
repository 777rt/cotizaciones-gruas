import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { KpiTarget } from './entities/kpi-target.entity';

@Controller('analytics')
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('kpis')
    getKpis() { return this.analyticsService.getKpis(); }

    @Put('kpis/:id')
    updateKpi(@Param('id') id: string, @Body() data: Partial<KpiTarget>) {
        return this.analyticsService.updateKpi(+id, data);
    }

    @Get('dashboard/sales')
    getSalesDashboard() { return this.analyticsService.getSalesDashboard(); }

    @Get('dashboard/operations')
    getOperationsDashboard() { return this.analyticsService.getOperationsDashboard(); }
}
