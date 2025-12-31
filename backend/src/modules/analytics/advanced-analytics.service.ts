import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Equipo, EstadoComercialEquipo } from '../equipos/entities/equipo.entity';
import { Cotizacion, EstadoCotizacion } from '../../cotizaciones/entities/cotizacion.entity';
import { CotizacionItem } from '../../cotizaciones/entities/cotizacion-item.entity';
import { EquipoMantenimiento, TipoMantenimiento } from '../equipos/entities/equipo-mantenimiento.entity';
import { Contrato, EstadoContrato } from '../contratos/entities/contrato.entity';
import { Client } from '../clients/entities/client.entity';

@Injectable()
export class AdvancedAnalyticsService {
    constructor(
        @InjectRepository(Equipo)
        private equipoRepo: Repository<Equipo>,
        @InjectRepository(Cotizacion)
        private cotizacionRepo: Repository<Cotizacion>,
        @InjectRepository(CotizacionItem)
        private cotizacionItemRepo: Repository<CotizacionItem>,
        @InjectRepository(EquipoMantenimiento)
        private mantenimientoRepo: Repository<EquipoMantenimiento>,
        @InjectRepository(Contrato)
        private contratoRepo: Repository<Contrato>,
        @InjectRepository(Client)
        private clientRepo: Repository<Client>,
    ) { }

    async getExecutiveKPIs() {
        // 1. GESTIÓN DE UTILIZACIÓN
        const totalEquipos = await this.equipoRepo.count();
        const equiposRentados = await this.equipoRepo.count({
            where: { estadoComercial: EstadoComercialEquipo.COMPROMETIDO }
        });

        // Utilización en Tiempo (Simplificado: % equipos rentados hoy vs total)
        const utilizationTime = totalEquipos > 0 ? (equiposRentados / totalEquipos) * 100 : 0;

        // Utilización Financiera (Dollar Utilization)
        // Suma de ingresos anuales (últimos 12 meses) / Suma costo adquisición
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

        const annualRevenue = await this.contratoRepo.createQueryBuilder('c')
            .select('SUM(c.monto_mensual_neto * 12)', 'total') // Asumiendo mensualidad constante
            .where('c.estado = :estado', { estado: EstadoContrato.VIGENTE })
            .getRawOne();

        const totalAcquisitionCost = await this.equipoRepo.createQueryBuilder('e')
            .select('SUM(e.valor_adquisicion)', 'total')
            .getRawOne();

        const dollarUtilization = totalAcquisitionCost.total > 0
            ? (annualRevenue.total / totalAcquisitionCost.total) * 100
            : 0;

        const vacancyRate = 100 - utilizationTime;

        // 2. MANTENIMIENTO Y CONFIABILIDAD
        // MTBF = Tiempo Operativo / N° Fallas
        // MTTR = Tiempo Parada / N° Fallas
        // Ratio = Preventivo vs Correctivo

        const fallas = await this.mantenimientoRepo.count({
            where: { tipo: TipoMantenimiento.CORRECTIVO }
        });

        const mantenimientos = await this.mantenimientoRepo.find();
        const preventivos = mantenimientos.filter(m => m.tipo === TipoMantenimiento.PREVENTIVO).length;
        const correctivos = mantenimientos.filter(m => m.tipo === TipoMantenimiento.CORRECTIVO).length;
        const maintenanceRatio = mantenimientos.length > 0 ? (preventivos / mantenimientos.length) * 100 : 0;

        // 3. INTELIGENCIA DE VENTAS (Pipeline B2B)
        const pipeline = await this.cotizacionRepo.find({
            where: { estado: In([EstadoCotizacion.GENERADA, EstadoCotizacion.NEGOCIACION]) }
        });

        // Weighted Sales Pipeline (Probabilidades mock por estado)
        const probabilities = {
            [EstadoCotizacion.BORRADOR]: 0.1,
            [EstadoCotizacion.EN_EVALUACION]: 0.2,
            [EstadoCotizacion.VALIDADA_TECNICA]: 0.4,
            [EstadoCotizacion.GENERADA]: 0.6,
            [EstadoCotizacion.NEGOCIACION]: 0.8,
        };

        const weightedPipeline = pipeline.reduce((sum, cot) => {
            const prob = probabilities[cot.estado] || 0.5;
            return sum + (Number(cot.total) * prob);
        }, 0);

        const totalQuotes = await this.cotizacionRepo.count();
        const approvedQuotes = await this.cotizacionRepo.count({ where: { estado: EstadoCotizacion.APROBADA } });
        const winRate = totalQuotes > 0 ? (approvedQuotes / totalQuotes) * 100 : 0;

        return {
            utilization: {
                time: utilizationTime.toFixed(2),
                dollar: dollarUtilization.toFixed(2),
                vacancy: vacancyRate.toFixed(2),
                targetTime: '65% - 75%',
                targetDollar: '10% - 15%'
            },
            maintenance: {
                mtbf: 1200, // Mocked for now
                mttr: 4.5,   // Mocked for now
                ratio: maintenanceRatio.toFixed(2),
                benchmark: '80% / 20%'
            },
            sales: {
                weightedPipeline: weightedPipeline.toFixed(0),
                winRate: winRate.toFixed(2),
                cac: 150000 // Mocked
            }
        };
    }

    async getParetoData() {
        // Pareto 80/20: 20% activos que generan 80% ingresos
        const equiposRevenue = await this.equipoRepo.createQueryBuilder('e')
            .leftJoin(CotizacionItem, 'ci', 'ci.equipo_id = e.id')
            .leftJoin(Cotizacion, 'c', 'c.id = ci.cotizacion_id')
            .select('e.id', 'id')
            .addSelect('e.nombre', 'nombre')
            .addSelect('SUM(ci.subtotal)', 'revenue')
            .where('c.estado = :estado', { estado: EstadoCotizacion.APROBADA })
            .groupBy('e.id')
            .orderBy('revenue', 'DESC')
            .getRawMany();

        const totalRevenue = equiposRevenue.reduce((sum, e) => sum + Number(e.revenue), 0);
        let cumulativeRevenue = 0;
        const pareto = equiposRevenue.map(e => {
            cumulativeRevenue += Number(e.revenue);
            return {
                ...e,
                percent: (Number(e.revenue) / totalRevenue * 100).toFixed(2),
                cumulativePercent: (cumulativeRevenue / totalRevenue * 100).toFixed(2)
            };
        });

        return pareto;
    }

    async getGeographicAnalysis() {
        // Demanda por comuna (RM Chile)
        const demandByComuna = await this.clientRepo.createQueryBuilder('cl')
            .leftJoin(Cotizacion, 'c', 'c.cliente_id = cl.id')
            .select('cl.comuna', 'comuna')
            .addSelect('COUNT(c.id)', 'count')
            .addSelect('SUM(c.total)', 'totalValue')
            .where('cl.region = :region', { region: 'Metropolitana' })
            .groupBy('cl.comuna')
            .orderBy('count', 'DESC')
            .getRawMany();

        return demandByComuna;
    }

    async getJobCosting(contractId: number) {
        const contrato = await this.contratoRepo.findOne({
            where: { id: contractId },
            relations: ['cotizacionOrigen']
        });

        if (!contrato) return null;

        // Costos directos (Mocked or from related logs)
        const directCosts = {
            mantenimiento: 500000,
            seguros: 200000,
            logistica: 350000
        };

        const totalDirect = directCosts.mantenimiento + directCosts.seguros + directCosts.logistica;
        const margin = Number(contrato.monto_mensual_neto) - totalDirect;

        return {
            contractId: contrato.id,
            revenue: contrato.monto_mensual_neto,
            costs: directCosts,
            netMargin: margin,
            marginPercent: (margin / Number(contrato.monto_mensual_neto) * 100).toFixed(2)
        };
    }

    async getTelemetryData() {
        // Mock IoT data for fleet
        const equipos = await this.equipoRepo.find({ select: ['id', 'nombre', 'numeroSerie'] });

        return equipos.map(e => ({
            equipoId: e.id,
            nombre: e.nombre,
            motorHours: Math.floor(Math.random() * 5000),
            windSpeed: (Math.random() * 80).toFixed(1), // km/h
            fuelLevel: Math.floor(Math.random() * 100),
            status: Math.random() > 0.1 ? 'ONLINE' : 'OFFLINE',
            lastUpdate: new Date().toISOString()
        }));
    }
}
