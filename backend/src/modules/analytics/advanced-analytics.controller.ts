import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AdvancedAnalyticsService } from './advanced-analytics.service';

@Controller('analytics-advanced')
export class AdvancedAnalyticsController {
    constructor(private readonly analyticsService: AdvancedAnalyticsService) { }

    @Get('executive-kpis')
    async getExecutiveKPIs() {
        return this.analyticsService.getExecutiveKPIs();
    }

    @Get('pareto')
    async getParetoData() {
        return this.analyticsService.getParetoData();
    }

    @Get('geographic')
    async getGeographicAnalysis() {
        return this.analyticsService.getGeographicAnalysis();
    }

    @Get('job-costing/:id')
    async getJobCosting(@Param('id') id: number) {
        return this.analyticsService.getJobCosting(id);
    }

    @Get('telemetry')
    async getTelemetryData() {
        return this.analyticsService.getTelemetryData();
    }
}
