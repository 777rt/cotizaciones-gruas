import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { CostDefinition } from './entities/cost-definition.entity';
import { TariffRule } from './entities/tariff-rule.entity';

@Controller('pricing')
export class PricingController {
    constructor(private readonly pricingService: PricingService) { }

    // Costs
    @Get('costs')
    findAllCosts() {
        return this.pricingService.findAllCosts();
    }

    @Post('costs')
    createCost(@Body() cost: Partial<CostDefinition>) {
        return this.pricingService.createCost(cost);
    }

    @Put('costs/:id')
    updateCost(@Param('id') id: string, @Body() cost: Partial<CostDefinition>) {
        return this.pricingService.updateCost(+id, cost); // Cast string ID to number
    }

    // Tariffs
    @Get('tariffs')
    findAllTariffs() {
        return this.pricingService.findAllTariffs();
    }

    // Calculation Simulator
    @Post('simulate')
    simulatePrice(@Body() params: any) {
        return this.pricingService.simulatePrice(params);
    }
}
