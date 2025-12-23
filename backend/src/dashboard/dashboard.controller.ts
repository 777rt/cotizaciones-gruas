import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../modules/auth/guards/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('executive-kpis')
    async getExecutiveKPIs() {
        return this.dashboardService.getExecutiveKPIs();
    }

    @Get('commercial-stats')
    async getCommercialStats() {
        return this.dashboardService.getCommercialKPIs();
    }

    @Get('inventory-stats')
    async getInventoryStats() {
        return this.dashboardService.getInventoryKPIs();
    }

    @Get('logistics-stats')
    async getLogisticsStats() {
        return this.dashboardService.getLogisticsKPIs();
    }

    @Get('financial-stats')
    async getFinancialStats() {
        return this.dashboardService.getFinancialKPIs();
    }

    @Get('client-stats')
    async getClientStats() {
        return this.dashboardService.getClientKPIs();
    }

    @Get('pipeline-detail')
    async getPipelineDetail() {
        return this.dashboardService.getPipelineDetail();
    }

    @Get('win-rate-detail')
    async getWinRateDetail() {
        return this.dashboardService.getWinRateDetail();
    }

    @Get('alerts')
    async getCriticalAlerts() {
        return this.dashboardService.getCriticalAlerts();
    }
}
