
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo, EstadoComercialEquipo, EstadoEquipo } from '../equipos/entities/equipo.entity';
import { Cotizacion, EstadoCotizacion } from '../../cotizaciones/entities/cotizacion.entity';

@Injectable()
export class LogisticsService {

    constructor(
        @InjectRepository(Equipo)
        private equipoRepository: Repository<Equipo>,
        @InjectRepository(Cotizacion)
        private cotizacionRepository: Repository<Cotizacion>
    ) { }

    async getKPIs() {
        // --- 1. OTIF (On-Time In-Full) ---
        // Proxy: Disponibilidad de flota como indicador de capacidad de cumplimiento
        const totalEquipos = await this.equipoRepository.count();
        const availableEquipos = await this.equipoRepository.count({ where: { estadoComercial: EstadoComercialEquipo.DISPONIBLE } });
        const otifValue = totalEquipos > 0 ? ((availableEquipos / totalEquipos) * 100) : 0;

        // --- 2. Cycle Time Promedio ---
        // Tiempo promedio desde creación hasta aprobación de cotizaciones
        const approvedQuotes = await this.cotizacionRepository.find({
            where: { estado: EstadoCotizacion.APROBADA },
            select: ['created_at', 'fecha_aprobacion', 'id'],
            take: 100 // Sample size constraint for performance
        });

        let cycleTimeDays = 0;
        if (approvedQuotes.length > 0) {
            const totalMilliseconds = approvedQuotes.reduce((acc, quote) => {
                const start = quote.created_at ? new Date(quote.created_at).getTime() : 0;
                // Si fecha_aprobacion es null (legacy), usamos updated_at como proxy
                const end = quote.fecha_aprobacion ? new Date(quote.fecha_aprobacion).getTime() : (quote['updated_at'] ? new Date(quote['updated_at']).getTime() : new Date().getTime());
                return acc + Math.max(0, end - start);
            }, 0);
            cycleTimeDays = (totalMilliseconds / approvedQuotes.length) / (1000 * 60 * 60 * 24);
        }

        // --- 3. Excepciones Activas ---
        // Cotizaciones vencidas o rechazadas recientemente que requieren atención
        const activeExceptions = await this.cotizacionRepository.count({
            where: [
                { estado: EstadoCotizacion.VENCIDA },
                { estado: EstadoCotizacion.OBSERVADA }
            ]
        });

        // --- 4. Devoluciones (RMA) ---
        // Equipos en estado MANTENCION (Falla/Reparación) vs Total
        const maintenanceEquipos = await this.equipoRepository.count({ where: { estado: EstadoEquipo.MANTENCION } });
        const rmaRate = totalEquipos > 0 ? (maintenanceEquipos / totalEquipos) * 100 : 0;

        return {
            otif: { value: parseFloat(otifValue.toFixed(1)), trend: 0, target: 95 },
            cycleTime: { value: parseFloat(cycleTimeDays.toFixed(1)), trend: 0, unit: 'días' },
            exceptions: { value: activeExceptions, details: `${activeExceptions} Órdenes con incidencias` },
            rma: { value: parseFloat(rmaRate.toFixed(1)), satisfaction: 100 }
        };
    }

    async getShipments(filter: string) {
        // Fetch Approved Cotizaciones as "Shipments" (Active Logistics)
        const cotizaciones = await this.cotizacionRepository.find({
            where: { estado: EstadoCotizacion.APROBADA },
            relations: ['cliente'],
            order: { updated_at: 'DESC' },
            take: 20
        });

        // Map Cotizaciones to Shipments Interface
        const shipments = cotizaciones.map((cot, index) => {
            // Logic to simulate varied status for the demo based on ID
            // In a real system, this would come from a 'Despacho' entity
            const statuses: any[] = ['EN_RUTA', 'ENTREGADO', 'PENDIENTE', 'RETRASADO'];
            const simulatedStatus = statuses[cot.id % 4];

            return {
                id: cot.codigo || `ORD-${cot.id}`,
                client: cot.cliente?.razonSocial || 'Cliente Desconocido',
                status: simulatedStatus,
                eta: cot.plazo_entrega || 'Por definir',
                progress: simulatedStatus === 'ENTREGADO' ? 100 : (simulatedStatus === 'EN_RUTA' ? 65 : 10),
                currentStage: simulatedStatus === 'EN_RUTA' ? 'EN_TRANSITO' : simulatedStatus,
                type: simulatedStatus === 'RETRASADO' ? 'warning' : 'standard',
                coordinates: { lat: -33.4372 + (index * 0.01), lng: -70.6506 + (index * 0.01) }, // Simulated Geo spread
                exception: simulatedStatus === 'RETRASADO' ? 'Retraso en Salida' : undefined,
                alert: simulatedStatus === 'RETRASADO' ? 'Requiere gestión manual' : undefined
            };
        });

        if (!filter || filter === 'all') {
            return shipments;
        }
        if (filter === 'transit') return shipments.filter(s => s.status === 'EN_RUTA' || s.status === 'RETRASADO');
        if (filter === 'delivered') return shipments.filter(s => s.status === 'ENTREGADO');
        if (filter === 'alerts') return shipments.filter(s => s.status === 'RETRASADO');
        return shipments;
    }

    async calculateATP(sku: string, strategy: 'push' | 'pull' = 'pull') {
        const queryBuilder = this.equipoRepository.createQueryBuilder('equipo');

        if (sku && sku !== 'any' && sku !== '') {
            queryBuilder.where("equipo.modelo LIKE :sku OR equipo.nombre LIKE :sku", { sku: `%${sku}%` });
        }

        const stats = await queryBuilder
            .select("SUM(CASE WHEN equipo.estadoComercial = :disp THEN 1 ELSE 0 END)", "onHand")
            .addSelect("SUM(CASE WHEN equipo.estadoComercial = :res OR equipo.estadoComercial = :comp THEN 1 ELSE 0 END)", "committed")
            .setParameters({
                disp: EstadoComercialEquipo.DISPONIBLE,
                res: EstadoComercialEquipo.RESERVADO,
                comp: EstadoComercialEquipo.COMPROMETIDO
            })
            .getRawOne();

        const onHand = parseInt(stats.onHand || '0');
        const committed = parseInt(stats.committed || '0');
        const incomingSupply = 0; // Purchase Orders logic usually goes here

        // Push strategy adds Forecast (simulated 20% of on-hand or fixed buffer)
        const forecast = strategy === 'push' ? Math.ceil((onHand + 1) * 0.2) + 5 : 0;

        const atp = Math.max(0, (onHand + incomingSupply + forecast) - committed);

        return {
            sku: sku || 'Catálogo Completo',
            strategy,
            onHand: onHand,
            supply: incomingSupply,
            committed: committed,
            forecast: forecast,
            atpTotal: atp,
            canPromise: atp > 0
        };
    }

    async resolveException(id: string) {
        // En un sistema real, esto actualizaría el estado en la DB o crearía un ticket
        return { success: true, message: `Incidencia ${id} marcada como resuelta.` };
    }
}
