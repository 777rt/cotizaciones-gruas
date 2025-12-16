import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PricingController } from './pricing.controller';
import { PricingService } from './pricing.service';
import { CostDefinition } from './entities/cost-definition.entity';
import { TariffRule } from './entities/tariff-rule.entity';

@Module({
    imports: [TypeOrmModule.forFeature([CostDefinition, TariffRule])],
    controllers: [PricingController],
    providers: [PricingService],
    exports: [PricingService]
})
export class PricingModule { }
