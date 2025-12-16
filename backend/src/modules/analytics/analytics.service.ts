import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KpiTarget } from './entities/kpi-target.entity';

@Injectable()
export class AnalyticsService implements OnModuleInit {
    constructor(
        @InjectRepository(KpiTarget)
        private kpiRepo: Repository<KpiTarget>,
    ) { }

    async onModuleInit() {
        // Seed default KPIs if needed
        if (await this.kpiRepo.count() === 0) {
            await this.kpiRepo.save([
                { name: 'Tasa Conversión Global', category: 'SALES', targetValue: 20.0, unit: '%', warningThreshold: 15.0 },
                { name: 'Ciclo Venta Promedio', category: 'SALES', targetValue: 14.0, unit: 'Days', warningThreshold: 20.0 },
                { name: 'OEE Flota Grúas', category: 'OPERATIONS', targetValue: 85.0, unit: '%', warningThreshold: 75.0 },
                { name: 'MTTR Promedio', category: 'OPERATIONS', targetValue: 48.0, unit: 'Hours', warningThreshold: 72.0 },
                { name: 'Tasa Abandono (Churn)', category: 'SALES', targetValue: 5.0, unit: '%', warningThreshold: 8.0 },
            ]);
        }
    }

    getKpis() { return this.kpiRepo.find(); }

    updateKpi(id: number, data: Partial<KpiTarget>) {
        return this.kpiRepo.update(id, data);
    }

    // MOCK DATA GENERATORS (In real app, this would aggregate SQL queries)
    async getSalesDashboard() {
        // Mock metrics for funnel
        return {
            funnel: {
                leads: 120,
                proposals: 85,
                negotiation: 45,
                closed: 22
            },
            churnReason: [
                { reason: 'Precio Alto', count: 15 },
                { reason: 'Sin Stock', count: 8 },
                { reason: 'Tiempos Entrega', count: 5 },
                { reason: 'Otro', count: 3 },
            ],
            conversionTrend: [18, 19, 21, 20, 22, 23] // Last 6 months
        };
    }

    async getOperationsDashboard() {
        // Mock metrics for assets
        return {
            oeeGlobal: 82.5,
            mttrGlobal: 52, // hours
            mtbfGlobal: 1400, // hours
            assetHealth: [
                { name: 'GR-001', health: 95, status: 'GOOD' },
                { name: 'GR-003', health: 45, status: 'CRITICAL' }, // Needs maintenance
                { name: 'GR-005', health: 88, status: 'GOOD' },
            ]
        };
    }
}
