import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CostDefinition, CostType } from './entities/cost-definition.entity';
import { TariffRule, TariffType } from './entities/tariff-rule.entity';

@Injectable()
export class PricingService {
    constructor(
        @InjectRepository(CostDefinition)
        private costRepo: Repository<CostDefinition>,
        @InjectRepository(TariffRule)
        private tariffRepo: Repository<TariffRule>,
    ) { }

    findAllCosts() {
        return this.costRepo.find({ order: { type: 'ASC', name: 'ASC' } });
    }

    createCost(cost: Partial<CostDefinition>) {
        const newCost = this.costRepo.create(cost);
        return this.costRepo.save(newCost);
    }

    updateCost(id: number, cost: Partial<CostDefinition>) {
        return this.costRepo.update(id, cost);
    }

    findAllTariffs() {
        return this.tariffRepo.find();
    }

    async simulatePrice(params: { basePrice: number, durationMonths: number, distanceKm: number }) {
        // 1. Base Calculation
        let total = params.basePrice * params.durationMonths;
        let log = [`Base: ${total} (${params.basePrice} x ${params.durationMonths})`];

        // 2. Apply Duration Rules
        const rules = await this.tariffRepo.find({ where: { type: TariffType.DURATION, active: true } });
        let discountFactor = 1.0;

        for (const rule of rules) {
            if (params.durationMonths >= (rule.min_value || 0) && params.durationMonths <= (rule.max_value || 999)) {
                discountFactor = parseFloat(rule.factor as any);
                log.push(`Rule Applied: ${rule.name} (Factor: ${discountFactor})`);
                break; // Apply best matching rule usually, or cumulative. Here simple.
            }
        }

        total = total * discountFactor;

        // 3. Logistic Costs (Mocked logic based on standard cost)
        // Attempt to find standard km cost
        const kmCost = await this.costRepo.findOne({ where: { name: 'Costo Km Logística' } });
        const costPerKm = kmCost ? parseFloat(kmCost.value as any) : 1500; // default 1500 if not set

        const logisticCost = params.distanceKm * costPerKm * 2; // Roundtrip
        log.push(`Logistics: ${logisticCost} (${params.distanceKm}km x ${costPerKm} x 2)`);

        total += logisticCost;

        return {
            finalPrice: total,
            logisticCost,
            breakdown: log
        };
    }
}
