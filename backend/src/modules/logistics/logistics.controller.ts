
import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { LogisticsService } from './logistics.service';

@Controller('logistics')
export class LogisticsController {
    constructor(private readonly logisticsService: LogisticsService) { }

    @Get('kpis')
    getKPIs() {
        return this.logisticsService.getKPIs();
    }

    @Get('shipments')
    getShipments(@Query('filter') filter: string) {
        return this.logisticsService.getShipments(filter);
    }

    @Get('atp/:sku')
    calculateATP(@Param('sku') sku: string, @Query('strategy') strategy: 'push' | 'pull') {
        return this.logisticsService.calculateATP(sku, strategy);
    }

    @Post('exceptions/:id/resolve')
    resolveException(@Param('id') id: string) {
        return this.logisticsService.resolveException(id);
    }
    @Get('ping')
    ping() {
        return { message: 'pong' };
    }
}
