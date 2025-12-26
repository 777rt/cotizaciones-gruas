import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CostDefinition, CostType } from './entities/cost-definition.entity';
import { TariffRule, TariffType } from './entities/tariff-rule.entity';
import { SimulatePriceDto } from './dto/simulate-price.dto';
import { FormalPricingEngine } from '../../shared/common/services/formal-pricing-engine.service';
import { ImmutableAuditService } from '../../shared/common/services/immutable-audit.service';

// Constantes de seguridad para prevenir overflow
const MAX_SAFE_PRICE = 999999999; // ~999 millones
const MAX_SAFE_MULTIPLICATION = 999999999;

@Injectable()
export class PricingService {
    constructor(
        @InjectRepository(CostDefinition)
        private costRepo: Repository<CostDefinition>,
        @InjectRepository(TariffRule)
        private tariffRepo: Repository<TariffRule>,
        // 🔒 SEGURIDAD: Motor de cálculo con verificación formal
        private formalPricingEngine: FormalPricingEngine,
        // 🔒 SEGURIDAD: Auditoría inmutable de cambios de precio
        private auditService: ImmutableAuditService,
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

    /**
     * Simula el precio con verificación formal de invariantes matemáticas
     * GARANTÍA: Total >= 0, sin integer overflow, auditoría completa
     */
    async simulatePrice(params: SimulatePriceDto) {
        try {
            // 🔒 SEGURIDAD: Usar motor de cálculo con verificación formal
            const result = await this.formalPricingEngine.calculatePrice({
                items: [{
                    precio_unitario: params.basePrice,
                    cantidad: params.durationMonths
                }],
                iva: 19, // IVA estándar Chile
                descuento: params.discountFactor ? (1 - params.discountFactor) * 100 : 0
            });

            // 🔒 SEGURIDAD: Auditar cálculo de precio
            await this.auditService.logPriceChange({
                userId: 0, // Sistema
                userName: 'PricingSimulator',
                cotizacionId: 0, // Simulación
                oldPrice: 0,
                newPrice: result.precio_final,
                reason: 'Price simulation',
                ipAddress: '127.0.0.1'
            });

            // Generar prueba de corrección matemática
            const proof = this.formalPricingEngine.generateCorrectnessProof(result);

            return {
                finalPrice: result.precio_final,
                subtotal: result.subtotal,
                total: result.total,
                breakdown: {
                    basePrice: params.basePrice,
                    durationMonths: params.durationMonths,
                    distanceKm: params.distanceKm,
                    iva: 19,
                    descuento: params.discountFactor ? (1 - params.discountFactor) * 100 : 0
                },
                // 🔒 SEGURIDAD: Incluir prueba de corrección
                mathematicalProof: proof,
                invariantsVerified: result.invariants_verified,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            // 🔒 SEGURIDAD: No exponer detalles del error
            console.error('Error in price simulation:', error);
            throw new BadRequestException('Error al simular precio. Verifique los parámetros.');
        }
    }
}
