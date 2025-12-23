import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, Between, Not, IsNull } from 'typeorm';
import { Cotizacion, EstadoCotizacion } from '../cotizaciones/entities/cotizacion.entity';
import { Equipo, EstadoEquipo, EstadoComercialEquipo } from '../modules/equipos/entities/equipo.entity';
import { Client } from '../modules/clients/entities/client.entity';

@Injectable()
export class DashboardService {
    constructor(
        @InjectRepository(Cotizacion)
        private cotizacionesRepo: Repository<Cotizacion>,
        @InjectRepository(Equipo)
        private equiposRepo: Repository<Equipo>,
        @InjectRepository(Client)
        private clientesRepo: Repository<Client>,
    ) { }

    async getExecutiveKPIs() {
        const [
            commercialKPIs,
            inventoryKPIs,
            logisticsKPIs,
            financialKPIs,
            clientKPIs,
            alerts
        ] = await Promise.all([
            this.getCommercialKPIs(),
            this.getInventoryKPIs(),
            this.getLogisticsKPIs(),
            this.getFinancialKPIs(),
            this.getClientKPIs(),
            this.getCriticalAlerts()
        ]);

        return {
            commercial: commercialKPIs,
            inventory: inventoryKPIs,
            logistics: logisticsKPIs,
            financial: financialKPIs,
            clients: clientKPIs,
            alerts: alerts,
            timestamp: new Date()
        };
    }

    // ========================================
    // COMERCIAL KPIs
    // ========================================
    async getCommercialKPIs() {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastDayOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

        // Pipeline Value
        const activeCotizaciones = await this.cotizacionesRepo.find({
            where: [
                { estado: EstadoCotizacion.BORRADOR },
                { estado: EstadoCotizacion.EN_EVALUACION },
                { estado: EstadoCotizacion.VALIDADA_TECNICA },
                { estado: EstadoCotizacion.GENERADA },
                { estado: EstadoCotizacion.NEGOCIACION }
            ]
        });

        const pipelineValue = activeCotizaciones.reduce((sum, cot) => sum + Number(cot.total || 0), 0);

        // Win Rate
        const totalCerradas = await this.cotizacionesRepo.count({
            where: [
                { estado: EstadoCotizacion.APROBADA },
                { estado: EstadoCotizacion.RECHAZADA }
            ]
        });

        const ganadas = await this.cotizacionesRepo.count({
            where: { estado: EstadoCotizacion.APROBADA }
        });

        const winRate = totalCerradas > 0 ? (ganadas / totalCerradas) * 100 : 0;

        // Cotizaciones este mes
        const cotizacionesMes = await this.cotizacionesRepo.count({
            where: {
                created_at: MoreThan(firstDayOfMonth)
            }
        });

        // Cotizaciones mes anterior
        const cotizacionesMesAnterior = await this.cotizacionesRepo.count({
            where: {
                created_at: Between(firstDayOfLastMonth, lastDayOfLastMonth)
            }
        });

        const tendenciaMensual = cotizacionesMesAnterior > 0
            ? ((cotizacionesMes - cotizacionesMesAnterior) / cotizacionesMesAnterior) * 100
            : 0;

        // Ticket Promedio
        const cotizacionesConTotal = await this.cotizacionesRepo.find({
            where: { total: MoreThan(0) }
        });

        const ticketPromedio = cotizacionesConTotal.length > 0
            ? cotizacionesConTotal.reduce((sum, cot) => sum + Number(cot.total), 0) / cotizacionesConTotal.length
            : 0;

        // Tiempo Promedio de Cierre
        const cotizacionesAprobadas = await this.cotizacionesRepo.find({
            where: { estado: EstadoCotizacion.APROBADA }
        });

        let tiempoPromedioCierre = 0;
        if (cotizacionesAprobadas.length > 0) {
            const tiempos = cotizacionesAprobadas
                .filter(c => c.fecha_aprobacion && c.created_at)
                .map(c => {
                    const diff = new Date(c.fecha_aprobacion).getTime() - new Date(c.created_at).getTime();
                    return diff / (1000 * 60 * 60 * 24); // días
                });
            tiempoPromedioCierre = tiempos.length > 0
                ? tiempos.reduce((a, b) => a + b, 0) / tiempos.length
                : 0;
        }

        // Distribución por Estado
        const distribucion = {
            borrador: await this.cotizacionesRepo.count({ where: { estado: EstadoCotizacion.BORRADOR } }),
            enEvaluacion: await this.cotizacionesRepo.count({ where: { estado: EstadoCotizacion.EN_EVALUACION } }),
            validada: await this.cotizacionesRepo.count({ where: { estado: EstadoCotizacion.VALIDADA_TECNICA } }),
            generada: await this.cotizacionesRepo.count({ where: { estado: EstadoCotizacion.GENERADA } }),
            negociacion: await this.cotizacionesRepo.count({ where: { estado: EstadoCotizacion.NEGOCIACION } }),
            aprobada: await this.cotizacionesRepo.count({ where: { estado: EstadoCotizacion.APROBADA } }),
            rechazada: await this.cotizacionesRepo.count({ where: { estado: EstadoCotizacion.RECHAZADA } })
        };

        // Valor en Riesgo (Negociación + Observada)
        const cotizacionesRiesgo = await this.cotizacionesRepo.find({
            where: [
                { estado: EstadoCotizacion.NEGOCIACION },
                { estado: EstadoCotizacion.OBSERVADA }
            ]
        });
        const valorEnRiesgo = cotizacionesRiesgo.reduce((sum, cot) => sum + Number(cot.total || 0), 0);

        // Tasa de Respuesta
        const enviadas = await this.cotizacionesRepo.count({
            where: { estado: Not(EstadoCotizacion.BORRADOR) }
        });
        const respondidas = await this.cotizacionesRepo.count({
            where: [
                { estado: EstadoCotizacion.APROBADA },
                { estado: EstadoCotizacion.RECHAZADA },
                { estado: EstadoCotizacion.NEGOCIACION }
            ]
        });
        const tasaRespuesta = enviadas > 0 ? (respondidas / enviadas) * 100 : 0;

        return {
            pipelineValue,
            winRate,
            cotizacionesMes,
            ticketPromedio,
            tiempoPromedioCierre,
            tendenciaMensual,
            valorEnRiesgo,
            tasaRespuesta,
            statusDistribution: distribucion,
            conversionFunnel: {
                borrador: distribucion.borrador,
                enEvaluacion: distribucion.enEvaluacion,
                generada: distribucion.generada,
                aprobada: distribucion.aprobada
            }
        };
    }

    // ========================================
    // INVENTORY KPIs
    // ========================================
    async getInventoryKPIs() {
        // Total de equipos
        const totalEquipos = await this.equiposRepo.count();

        // Por estado operativo
        const disponibles = await this.equiposRepo.count({
            where: { estado: EstadoEquipo.OPERATIVA }
        });

        const enMantenimiento = await this.equiposRepo.count({
            where: { estado: EstadoEquipo.MANTENCION }
        });

        const fueraServicio = await this.equiposRepo.count({
            where: { estado: EstadoEquipo.FUERA_SERVICIO }
        });

        const enBaja = await this.equiposRepo.count({
            where: { estado: EstadoEquipo.BAJA }
        });

        // Por estado comercial
        const disponiblesComercial = await this.equiposRepo.count({
            where: { estadoComercial: EstadoComercialEquipo.DISPONIBLE }
        });

        const reservados = await this.equiposRepo.count({
            where: { estadoComercial: EstadoComercialEquipo.RESERVADO }
        });

        const comprometidos = await this.equiposRepo.count({
            where: { estadoComercial: EstadoComercialEquipo.COMPROMETIDO }
        });

        // Tasa de utilización
        const tasaUtilizacion = totalEquipos > 0
            ? ((reservados + comprometidos) / totalEquipos) * 100
            : 0;

        // Valor total del inventario
        const equipos = await this.equiposRepo.find();
        const valorTotalInventario = equipos.reduce((sum, eq) => sum + Number(eq.valorAdquisicion || 0), 0);

        // Edad promedio del parque
        const equiposConFecha = equipos.filter(eq => eq.fechaArranque);
        let edadPromedioAnios = 0;
        if (equiposConFecha.length > 0) {
            const now = new Date();
            const edades = equiposConFecha.map(eq => {
                const diff = now.getTime() - new Date(eq.fechaArranque).getTime();
                return diff / (1000 * 60 * 60 * 24 * 365); // años
            });
            edadPromedioAnios = edades.reduce((a, b) => a + b, 0) / edades.length;
        }

        // Costo de mantenimiento mensual
        const costoMantenimientoMensual = equipos.reduce(
            (sum, eq) => sum + Number(eq.costoMantenimientoMensual || 0),
            0
        );

        // Distribución por tipo
        const distribucionTipo = {
            gruaTorre: equipos.filter(eq => eq.tipo === 'GRUA_TORRE').length,
            gruaMovil: equipos.filter(eq => eq.tipo === 'GRUA_MOVIL').length,
            pluma: equipos.filter(eq => eq.tipo === 'PLUMA').length,
            equipoApoyo: equipos.filter(eq => eq.tipo === 'EQUIPO_APOYO').length,
            otro: equipos.filter(eq => eq.tipo === 'OTRO').length
        };

        return {
            totalEquipos,
            disponibles,
            enMantenimiento,
            fueraServicio,
            enBaja,
            disponiblesComercial,
            reservados,
            comprometidos,
            tasaUtilizacion,
            valorTotalInventario,
            edadPromedioAnios,
            costoMantenimientoMensual,
            distribucionTipo
        };
    }

    // ========================================
    // LOGISTICS KPIs
    // ========================================
    async getLogisticsKPIs() {
        // Equipos comprometidos (próximos a entregar)
        const equiposComprometidos = await this.equiposRepo.count({
            where: { estadoComercial: EstadoComercialEquipo.COMPROMETIDO }
        });

        // Equipos reservados (entregas pendientes)
        const equiposReservados = await this.equiposRepo.count({
            where: { estadoComercial: EstadoComercialEquipo.RESERVADO }
        });

        // OTIF (On-Time In-Full) - Simulado por ahora
        const otif = 92.5; // TODO: Calcular basado en órdenes de trabajo reales

        // Tiempo promedio de montaje - Simulado
        const tiempoPromedioMontaje = 3.5; // días - TODO: Calcular desde órdenes de trabajo

        // Excepciones activas - Equipos en mantenimiento no programado
        const excepcionesActivas = await this.equiposRepo.count({
            where: { estado: EstadoEquipo.FUERA_SERVICIO }
        });

        // Certificaciones próximas a vencer (simulado)
        const certificacionesPorVencer = 5; // TODO: Implementar cuando se agregue módulo de certificaciones

        return {
            equiposComprometidos,
            equiposReservados,
            entregasPendientes: equiposComprometidos + equiposReservados,
            otif,
            tiempoPromedioMontaje,
            excepcionesActivas,
            certificacionesPorVencer
        };
    }

    // ========================================
    // FINANCIAL KPIs
    // ========================================
    async getFinancialKPIs() {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // Revenue mensual (cotizaciones aprobadas este mes)
        const cotizacionesAprobadas = await this.cotizacionesRepo.find({
            where: {
                estado: EstadoCotizacion.APROBADA,
                fecha_aprobacion: MoreThan(firstDayOfMonth)
            }
        });

        const revenueMensual = cotizacionesAprobadas.reduce(
            (sum, cot) => sum + Number(cot.total || 0),
            0
        );

        // Margen promedio (simulado - requiere costos reales)
        const margenPromedio = 35.5; // % - TODO: Calcular con costos reales

        // Forecast mensual (pipeline * win rate)
        const activeCotizaciones = await this.cotizacionesRepo.find({
            where: [
                { estado: EstadoCotizacion.EN_EVALUACION },
                { estado: EstadoCotizacion.VALIDADA_TECNICA },
                { estado: EstadoCotizacion.GENERADA },
                { estado: EstadoCotizacion.NEGOCIACION }
            ]
        });

        const pipelineActivo = activeCotizaciones.reduce((sum, cot) => sum + Number(cot.total || 0), 0);

        // Calcular win rate
        const totalCerradas = await this.cotizacionesRepo.count({
            where: [
                { estado: EstadoCotizacion.APROBADA },
                { estado: EstadoCotizacion.RECHAZADA }
            ]
        });

        const ganadas = await this.cotizacionesRepo.count({
            where: { estado: EstadoCotizacion.APROBADA }
        });

        const winRate = totalCerradas > 0 ? ganadas / totalCerradas : 0.3; // default 30%
        const forecastMensual = pipelineActivo * winRate;

        // Cuentas por cobrar (simulado)
        const cuentasPorCobrar = revenueMensual * 0.6; // 60% pendiente de cobro

        // DSO (Days Sales Outstanding) - simulado
        const dso = 45; // días promedio de cobro

        return {
            revenueMensual,
            margenPromedio,
            forecastMensual,
            cuentasPorCobrar,
            dso
        };
    }

    // ========================================
    // CLIENT KPIs
    // ========================================
    async getClientKPIs() {
        // Total de clientes
        const totalClientes = await this.clientesRepo.count();

        // Clientes activos (con cotizaciones recientes)
        const now = new Date();
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);

        const cotizacionesRecientes = await this.cotizacionesRepo.find({
            where: {
                created_at: MoreThan(threeMonthsAgo)
            },
            select: ['cliente_id']
        });

        const clientesActivosIds = [...new Set(cotizacionesRecientes.map(c => c.cliente_id).filter(id => id))];
        const clientesActivos = clientesActivosIds.length;
        const clientesInactivos = totalClientes - clientesActivos;

        // Top 5 clientes por valor
        const cotizacionesPorCliente = await this.cotizacionesRepo
            .createQueryBuilder('cotizacion')
            .select('cotizacion.cliente_id', 'clienteId')
            .addSelect('SUM(cotizacion.total)', 'totalValue')
            .where('cotizacion.cliente_id IS NOT NULL')
            .groupBy('cotizacion.cliente_id')
            .orderBy('totalValue', 'DESC')
            .limit(5)
            .getRawMany();

        const topClientes = await Promise.all(
            cotizacionesPorCliente.map(async (item) => {
                const cliente = await this.clientesRepo.findOne({
                    where: { id: item.clienteId }
                });
                return {
                    id: item.clienteId,
                    nombre: cliente?.razonSocial || 'Cliente Desconocido',
                    valor: Number(item.totalValue || 0)
                };
            })
        );

        // Tasa de retención (clientes con más de 1 cotización)
        const clientesConMultiplesCotizaciones = await this.cotizacionesRepo
            .createQueryBuilder('cotizacion')
            .select('cotizacion.cliente_id', 'clienteId')
            .addSelect('COUNT(*)', 'count')
            .where('cotizacion.cliente_id IS NOT NULL')
            .groupBy('cotizacion.cliente_id')
            .having('COUNT(*) > 1')
            .getRawMany();

        const tasaRetencion = totalClientes > 0
            ? (clientesConMultiplesCotizaciones.length / totalClientes) * 100
            : 0;

        // Valor promedio por cliente
        const totalCotizaciones = await this.cotizacionesRepo.find({
            where: { cliente_id: Not(IsNull()) }
        });
        const valorTotal = totalCotizaciones.reduce((sum, cot) => sum + Number(cot.total || 0), 0);
        const valorPromedioPorCliente = totalClientes > 0 ? valorTotal / totalClientes : 0;

        return {
            totalClientes,
            clientesActivos,
            clientesInactivos,
            topClientes,
            tasaRetencion,
            valorPromedioPorCliente
        };
    }

    // ========================================
    // CRITICAL ALERTS
    // ========================================
    async getCriticalAlerts() {
        const alerts = [];

        // Equipos fuera de servicio
        const equiposFueraServicio = await this.equiposRepo.count({
            where: { estado: EstadoEquipo.FUERA_SERVICIO }
        });

        if (equiposFueraServicio > 0) {
            alerts.push({
                type: 'error',
                category: 'inventory',
                title: 'Equipos Fuera de Servicio',
                message: `${equiposFueraServicio} equipo(s) requieren atención urgente`,
                count: equiposFueraServicio,
                priority: 'high'
            });
        }

        // Equipos en mantenimiento
        const equiposMantenimiento = await this.equiposRepo.count({
            where: { estado: EstadoEquipo.MANTENCION }
        });

        if (equiposMantenimiento > 0) {
            alerts.push({
                type: 'warning',
                category: 'inventory',
                title: 'Equipos en Mantenimiento',
                message: `${equiposMantenimiento} equipo(s) en proceso de mantención`,
                count: equiposMantenimiento,
                priority: 'medium'
            });
        }

        // Cotizaciones en evaluación
        const cotizacionesPendientes = await this.cotizacionesRepo.count({
            where: { estado: EstadoCotizacion.EN_EVALUACION }
        });

        if (cotizacionesPendientes > 0) {
            alerts.push({
                type: 'info',
                category: 'commercial',
                title: 'Evaluaciones Pendientes',
                message: `${cotizacionesPendientes} cotización(es) en evaluación técnica`,
                count: cotizacionesPendientes,
                priority: 'medium'
            });
        }

        // Cotizaciones en negociación
        const cotizacionesNegociacion = await this.cotizacionesRepo.count({
            where: { estado: EstadoCotizacion.NEGOCIACION }
        });

        if (cotizacionesNegociacion > 0) {
            alerts.push({
                type: 'warning',
                category: 'commercial',
                title: 'Negociaciones Activas',
                message: `${cotizacionesNegociacion} cotización(es) en proceso de negociación`,
                count: cotizacionesNegociacion,
                priority: 'high'
            });
        }

        return alerts;
    }

    // ========================================
    // PIPELINE DETAIL (Drill-Down)
    // ========================================
    async getPipelineDetail() {
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Cotizaciones activas en el pipeline
        const activeCotizaciones = await this.cotizacionesRepo.find({
            where: [
                { estado: EstadoCotizacion.BORRADOR },
                { estado: EstadoCotizacion.EN_EVALUACION },
                { estado: EstadoCotizacion.VALIDADA_TECNICA },
                { estado: EstadoCotizacion.GENERADA },
                { estado: EstadoCotizacion.NEGOCIACION }
            ],
            relations: ['cliente'],
            order: { total: 'DESC' }
        });

        // Valor total del pipeline
        const totalValue = activeCotizaciones.reduce((sum, cot) => sum + Number(cot.total || 0), 0);

        // Desglose por estado
        const byStatus = {
            borrador: {
                count: 0,
                value: 0,
                percentage: 0,
                cotizaciones: []
            },
            enEvaluacion: {
                count: 0,
                value: 0,
                percentage: 0,
                cotizaciones: []
            },
            validadaTecnica: {
                count: 0,
                value: 0,
                percentage: 0,
                cotizaciones: []
            },
            generada: {
                count: 0,
                value: 0,
                percentage: 0,
                cotizaciones: []
            },
            negociacion: {
                count: 0,
                value: 0,
                percentage: 0,
                cotizaciones: []
            }
        };

        // Agrupar por estado
        activeCotizaciones.forEach(cot => {
            const value = Number(cot.total || 0);
            const cotData = {
                id: cot.id,
                codigo: cot.codigo,
                cliente: cot.cliente?.razonSocial || 'Sin cliente',
                valor: value,
                fechaCreacion: cot.created_at
            };

            switch (cot.estado) {
                case EstadoCotizacion.BORRADOR:
                    byStatus.borrador.count++;
                    byStatus.borrador.value += value;
                    byStatus.borrador.cotizaciones.push(cotData);
                    break;
                case EstadoCotizacion.EN_EVALUACION:
                    byStatus.enEvaluacion.count++;
                    byStatus.enEvaluacion.value += value;
                    byStatus.enEvaluacion.cotizaciones.push(cotData);
                    break;
                case EstadoCotizacion.VALIDADA_TECNICA:
                    byStatus.validadaTecnica.count++;
                    byStatus.validadaTecnica.value += value;
                    byStatus.validadaTecnica.cotizaciones.push(cotData);
                    break;
                case EstadoCotizacion.GENERADA:
                    byStatus.generada.count++;
                    byStatus.generada.value += value;
                    byStatus.generada.cotizaciones.push(cotData);
                    break;
                case EstadoCotizacion.NEGOCIACION:
                    byStatus.negociacion.count++;
                    byStatus.negociacion.value += value;
                    byStatus.negociacion.cotizaciones.push(cotData);
                    break;
            }
        });

        // Calcular porcentajes
        Object.keys(byStatus).forEach(key => {
            byStatus[key].percentage = totalValue > 0
                ? (byStatus[key].value / totalValue) * 100
                : 0;
        });

        // Top 10 cotizaciones
        const topQuotations = activeCotizaciones.slice(0, 10).map(cot => ({
            id: cot.id,
            codigo: cot.codigo,
            cliente: cot.cliente?.razonSocial || 'Sin cliente',
            estado: cot.estado,
            valor: Number(cot.total || 0),
            fechaCreacion: cot.created_at,
            fechaVigencia: cot.fecha_vigencia
        }));

        // Histórico de los últimos 30 días (agrupado por semana)
        const historicalData = [];
        for (let i = 0; i < 4; i++) {
            const weekStart = new Date(now.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000);
            const weekEnd = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);

            const weekCotizaciones = await this.cotizacionesRepo.find({
                where: [
                    {
                        estado: EstadoCotizacion.BORRADOR,
                        created_at: Between(weekStart, weekEnd)
                    },
                    {
                        estado: EstadoCotizacion.EN_EVALUACION,
                        created_at: Between(weekStart, weekEnd)
                    },
                    {
                        estado: EstadoCotizacion.VALIDADA_TECNICA,
                        created_at: Between(weekStart, weekEnd)
                    },
                    {
                        estado: EstadoCotizacion.GENERADA,
                        created_at: Between(weekStart, weekEnd)
                    },
                    {
                        estado: EstadoCotizacion.NEGOCIACION,
                        created_at: Between(weekStart, weekEnd)
                    }
                ]
            });

            const weekValue = weekCotizaciones.reduce((sum, cot) => sum + Number(cot.total || 0), 0);

            historicalData.unshift({
                period: `Semana ${4 - i}`,
                startDate: weekStart,
                endDate: weekEnd,
                value: weekValue,
                count: weekCotizaciones.length
            });
        }

        return {
            metadata: {
                kpiName: 'Pipeline Total',
                description: 'Valor total de todas las cotizaciones activas en proceso de venta',
                calculation: 'SUM(cotizaciones.total) WHERE estado IN (borrador, en_evaluacion, validada_tecnica, generada, negociacion)',
                dataSource: 'Tabla: cotizaciones | Columnas: total, estado',
                lastUpdated: new Date()
            },
            summary: {
                totalValue,
                totalCount: activeCotizaciones.length,
                averageValue: activeCotizaciones.length > 0
                    ? totalValue / activeCotizaciones.length
                    : 0
            },
            breakdown: {
                byStatus
            },
            topQuotations,
            historical: historicalData,
            insights: [
                {
                    type: 'info',
                    title: 'Estado con mayor valor',
                    message: this.getHighestValueStatus(byStatus)
                },
                {
                    type: totalValue > 0 ? 'success' : 'warning',
                    title: 'Salud del Pipeline',
                    message: totalValue > 0
                        ? `Pipeline saludable con ${activeCotizaciones.length} oportunidades activas`
                        : 'No hay cotizaciones activas en el pipeline'
                }
            ]
        };
    }

    private getHighestValueStatus(byStatus: any): string {
        let maxValue = 0;
        let maxStatus = '';
        const statusNames = {
            borrador: 'Borradores',
            enEvaluacion: 'En Evaluación',
            validadaTecnica: 'Validadas Técnicamente',
            generada: 'Generadas',
            negociacion: 'En Negociación'
        };

        Object.keys(byStatus).forEach(key => {
            if (byStatus[key].value > maxValue) {
                maxValue = byStatus[key].value;
                maxStatus = statusNames[key];
            }
        });

        return `${maxStatus} concentra el mayor valor con $${(maxValue / 1000000).toFixed(1)}M`;
    }

    // ========================================
    // WIN RATE DETAIL (Drill-Down)
    // ========================================
    async getWinRateDetail() {
        const now = new Date();
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);

        // Cotizaciones cerradas (ganadas o perdidas)
        const cotizacionesCerradas = await this.cotizacionesRepo.find({
            where: [
                { estado: EstadoCotizacion.APROBADA },
                { estado: EstadoCotizacion.RECHAZADA }
            ],
            relations: ['cliente'],
            order: { created_at: 'DESC' }
        });

        const ganadas = cotizacionesCerradas.filter(c => c.estado === EstadoCotizacion.APROBADA);
        const perdidas = cotizacionesCerradas.filter(c => c.estado === EstadoCotizacion.RECHAZADA);

        const totalCerradas = cotizacionesCerradas.length;
        const totalGanadas = ganadas.length;
        const totalPerdidas = perdidas.length;

        const winRate = totalCerradas > 0 ? (totalGanadas / totalCerradas) * 100 : 0;
        const lossRate = totalCerradas > 0 ? (totalPerdidas / totalCerradas) * 100 : 0;

        // Valor ganado vs perdido
        const valorGanado = ganadas.reduce((sum, cot) => sum + Number(cot.total || 0), 0);
        const valorPerdido = perdidas.reduce((sum, cot) => sum + Number(cot.total || 0), 0);

        // Top 10 victorias
        const topWins = ganadas
            .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))
            .slice(0, 10)
            .map(cot => ({
                id: cot.id,
                codigo: cot.codigo,
                cliente: cot.cliente?.razonSocial || 'Sin cliente',
                valor: Number(cot.total || 0),
                fechaCreacion: cot.created_at,
                fechaAprobacion: cot.fecha_aprobacion
            }));

        // Top 10 pérdidas
        const topLosses = perdidas
            .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))
            .slice(0, 10)
            .map(cot => ({
                id: cot.id,
                codigo: cot.codigo,
                cliente: cot.cliente?.razonSocial || 'Sin cliente',
                valor: Number(cot.total || 0),
                fechaCreacion: cot.created_at,
                fechaRechazo: cot.updated_at
            }));

        // Histórico mensual de los últimos 6 meses
        const monthlyData = [];
        for (let i = 5; i >= 0; i--) {
            const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

            const monthCotizaciones = cotizacionesCerradas.filter(cot => {
                const createdDate = new Date(cot.created_at);
                return createdDate >= monthStart && createdDate <= monthEnd;
            });

            const monthGanadas = monthCotizaciones.filter(c => c.estado === EstadoCotizacion.APROBADA).length;
            const monthTotal = monthCotizaciones.length;
            const monthWinRate = monthTotal > 0 ? (monthGanadas / monthTotal) * 100 : 0;

            monthlyData.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short', year: 'numeric' }),
                startDate: monthStart,
                endDate: monthEnd,
                ganadas: monthGanadas,
                perdidas: monthTotal - monthGanadas,
                total: monthTotal,
                winRate: monthWinRate
            });
        }

        // Embudo de conversión
        const totalCotizaciones = await this.cotizacionesRepo.count();
        const enProceso = await this.cotizacionesRepo.count({
            where: [
                { estado: EstadoCotizacion.BORRADOR },
                { estado: EstadoCotizacion.EN_EVALUACION },
                { estado: EstadoCotizacion.VALIDADA_TECNICA },
                { estado: EstadoCotizacion.GENERADA },
                { estado: EstadoCotizacion.NEGOCIACION }
            ]
        });

        const conversionFunnel = {
            total: totalCotizaciones,
            enProceso: enProceso,
            cerradas: totalCerradas,
            ganadas: totalGanadas,
            perdidas: totalPerdidas
        };

        // Razones de pérdida (simulado - requiere campo en BD)
        const lossReasons = {
            precio: Math.floor(totalPerdidas * 0.4),
            tiempoRespuesta: Math.floor(totalPerdidas * 0.25),
            competencia: Math.floor(totalPerdidas * 0.2),
            otros: totalPerdidas - Math.floor(totalPerdidas * 0.85)
        };

        // Calcular tendencia
        const lastThreeMonths = monthlyData.slice(-3);
        const avgRecentWinRate = lastThreeMonths.reduce((sum, m) => sum + m.winRate, 0) / 3;
        const trend = avgRecentWinRate > winRate ? 'improving' : avgRecentWinRate < winRate ? 'declining' : 'stable';

        return {
            metadata: {
                kpiName: 'Win Rate',
                description: 'Porcentaje de cotizaciones ganadas sobre el total de cotizaciones cerradas (ganadas + perdidas)',
                calculation: '(COUNT(cotizaciones WHERE estado = APROBADA) / COUNT(cotizaciones WHERE estado IN (APROBADA, RECHAZADA))) * 100',
                dataSource: 'Tabla: cotizaciones | Columnas: estado, total, fecha_aprobacion',
                lastUpdated: new Date()
            },
            summary: {
                winRate,
                lossRate,
                totalCerradas,
                totalGanadas,
                totalPerdidas,
                valorGanado,
                valorPerdido,
                avgDealSize: totalGanadas > 0 ? valorGanado / totalGanadas : 0,
                trend
            },
            breakdown: {
                topWins,
                topLosses,
                lossReasons
            },
            conversionFunnel,
            historical: monthlyData,
            insights: [
                {
                    type: winRate >= 50 ? 'success' : winRate >= 30 ? 'warning' : 'error',
                    title: 'Tasa de Conversión',
                    message: winRate >= 50
                        ? `Excelente win rate de ${winRate.toFixed(1)}%, por encima del promedio de la industria`
                        : winRate >= 30
                            ? `Win rate de ${winRate.toFixed(1)}% está dentro del rango aceptable`
                            : `Win rate de ${winRate.toFixed(1)}% está por debajo del objetivo. Se recomienda revisar estrategia comercial`
                },
                {
                    type: trend === 'improving' ? 'success' : trend === 'declining' ? 'warning' : 'info',
                    title: 'Tendencia',
                    message: trend === 'improving'
                        ? 'El win rate muestra una tendencia positiva en los últimos 3 meses'
                        : trend === 'declining'
                            ? 'El win rate ha disminuido en los últimos 3 meses'
                            : 'El win rate se mantiene estable'
                },
                {
                    type: 'info',
                    title: 'Valor Promedio',
                    message: `Las cotizaciones ganadas tienen un valor promedio de $${(valorGanado / totalGanadas / 1000000).toFixed(2)}M`
                }
            ]
        };
    }
}
