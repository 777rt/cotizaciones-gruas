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

    @Get('monthly-quotations-detail')
    async getMonthlyQuotationsDetail() {
        return this.dashboardService.getMonthlyQuotationsDetail();
    }

    @Get('average-ticket-detail')
    async getAverageTicketDetail() {
        return this.dashboardService.getAverageTicketDetail();
    }

    @Get('monthly-revenue-detail')
    async getMonthlyRevenueDetail() {
        return this.dashboardService.getMonthlyRevenueDetail();
    }

    @Get('average-margin-detail')
    async getAverageMarginDetail() {
        return this.dashboardService.getAverageMarginDetail();
    }

    @Get('monthly-forecast-detail')
    async getMonthlyForecastDetail() {
        return this.dashboardService.getMonthlyForecastDetail();
    }

    @Get('accounts-receivable-detail')
    async getAccountsReceivableDetail() {
        return this.dashboardService.getAccountsReceivableDetail();
    }

    @Get('dso-detail')
    async getDSODetail() {
        return this.dashboardService.getDSODetail();
    }

    @Get('total-equipment-detail')
    async getTotalEquipmentDetail() {
        return this.dashboardService.getTotalEquipmentDetail();
    }

    @Get('available-equipment-detail')
    async getAvailableEquipmentDetail() {
        return this.dashboardService.getAvailableEquipmentDetail();
    }

    @Get('maintenance-equipment-detail')
    async getMaintenanceEquipmentDetail() {
        return this.dashboardService.getMaintenanceEquipmentDetail();
    }

    @Get('reserved-equipment-detail')
    async getReservedEquipmentDetail() {
        return this.dashboardService.getReservedEquipmentDetail();
    }

    @Get('pending-deliveries-detail')
    async getPendingDeliveriesDetail() {
        return this.dashboardService.getPendingDeliveriesDetail();
    }

    @Get('otif-detail')
    async getOTIFDetail() {
        return this.dashboardService.getOTIFDetail();
    }

    @Get('average-assembly-time-detail')
    async getAverageAssemblyTimeDetail() {
        return this.dashboardService.getAverageAssemblyTimeDetail();
    }

    @Get('active-exceptions-detail')
    async getActiveExceptionsDetail() {
        return this.dashboardService.getActiveExceptionsDetail();
    }

    @Get('total-clients-detail')
    async getTotalClientsDetail() {
        return this.dashboardService.getTotalClientsDetail();
    }

    @Get('active-clients-detail')
    async getActiveClientsDetail() {
        return this.dashboardService.getActiveClientsDetail();
    }

    @Get('retention-rate-detail')
    async getRetentionRateDetail() {
        return this.dashboardService.getRetentionRateDetail();
    }

    @Get('avg-client-value-detail')
    async getAvgClientValueDetail() {
        return this.dashboardService.getAvgClientValueDetail();
    }

    @Get('alerts')
    async getCriticalAlerts() {
        return this.dashboardService.getCriticalAlerts();
    }
}
