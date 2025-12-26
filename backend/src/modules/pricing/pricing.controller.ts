import { Controller, Get, Post, Body, Param, Put, Delete, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { CostDefinition } from './entities/cost-definition.entity';
import { TariffRule } from './entities/tariff-rule.entity';
import { SimulatePriceDto } from './dto/simulate-price.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('pricing')
@ApiTags('pricing')
export class PricingController {
    constructor(private readonly pricingService: PricingService) { }

    // Costs
    @Get('costs')
    @ApiOperation({ summary: 'Obtener todas las definiciones de costos' })
    findAllCosts() {
        return this.pricingService.findAllCosts();
    }

    @Post('costs')
    @ApiOperation({ summary: 'Crear nueva definición de costo' })
    createCost(@Body() cost: Partial<CostDefinition>) {
        return this.pricingService.createCost(cost);
    }

    @Put('costs/:id')
    @ApiOperation({ summary: 'Actualizar definición de costo' })
    updateCost(@Param('id', ParseIntPipe) id: number, @Body() cost: Partial<CostDefinition>) {
        return this.pricingService.updateCost(id, cost);
    }

    // Tariffs
    @Get('tariffs')
    @ApiOperation({ summary: 'Obtener todas las reglas tarifarias' })
    findAllTariffs() {
        return this.pricingService.findAllTariffs();
    }

    // Calculation Simulator
    @Post('simulate')
    @ApiOperation({ summary: 'Simular cálculo de precio con validación estricta' })
    @ApiResponse({ status: 200, description: 'Simulación exitosa' })
    @ApiResponse({ status: 400, description: 'Parámetros inválidos' })
    simulatePrice(@Body() params: SimulatePriceDto) {
        return this.pricingService.simulatePrice(params);
    }
}
