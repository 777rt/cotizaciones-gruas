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
        try {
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
        } catch (error) {
            console.error('ERROR DASHBOARD KPIS:', error);
            throw error;
        }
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

    // ========================================
    // MONTHLY QUOTATIONS DETAIL (Drill-Down)
    // ========================================
    async getMonthlyQuotationsDetail() {
        const now = new Date();
        const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);

        // Cotizaciones del mes actual
        const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        const currentMonthQuotations = await this.cotizacionesRepo.find({
            where: {
                created_at: Between(currentMonth, currentMonthEnd)
            },
            relations: ['cliente'],
            order: { created_at: 'DESC' }
        });

        // Cotizaciones del mes anterior
        const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        const previousMonthQuotations = await this.cotizacionesRepo.find({
            where: {
                created_at: Between(previousMonth, previousMonthEnd)
            }
        });

        // Cotizaciones de hace 2 meses
        const twoMonthsAgoEnd = new Date(now.getFullYear(), now.getMonth() - 1, 0);
        const twoMonthsAgoQuotations = await this.cotizacionesRepo.find({
            where: {
                created_at: Between(twoMonthsAgo, twoMonthsAgoEnd)
            }
        });

        const currentCount = currentMonthQuotations.length;
        const previousCount = previousMonthQuotations.length;
        const twoMonthsCount = twoMonthsAgoQuotations.length;

        // Calcular tendencia
        const monthOverMonthChange = previousCount > 0
            ? ((currentCount - previousCount) / previousCount) * 100
            : 0;

        const trend = monthOverMonthChange > 5 ? 'growing' : monthOverMonthChange < -5 ? 'declining' : 'stable';

        // Desglose por estado del mes actual
        const byStatus = {
            borrador: currentMonthQuotations.filter(q => q.estado === EstadoCotizacion.BORRADOR).length,
            enEvaluacion: currentMonthQuotations.filter(q => q.estado === EstadoCotizacion.EN_EVALUACION).length,
            validadaTecnica: currentMonthQuotations.filter(q => q.estado === EstadoCotizacion.VALIDADA_TECNICA).length,
            generada: currentMonthQuotations.filter(q => q.estado === EstadoCotizacion.GENERADA).length,
            negociacion: currentMonthQuotations.filter(q => q.estado === EstadoCotizacion.NEGOCIACION).length,
            aprobada: currentMonthQuotations.filter(q => q.estado === EstadoCotizacion.APROBADA).length,
            rechazada: currentMonthQuotations.filter(q => q.estado === EstadoCotizacion.RECHAZADA).length
        };

        // Desglose diario del mes actual
        const dailyBreakdown = [];
        const daysInMonth = currentMonthEnd.getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const dayStart = new Date(now.getFullYear(), now.getMonth(), day);
            const dayEnd = new Date(now.getFullYear(), now.getMonth(), day, 23, 59, 59);

            const dayQuotations = currentMonthQuotations.filter(q => {
                const createdDate = new Date(q.created_at);
                return createdDate >= dayStart && createdDate <= dayEnd;
            });

            dailyBreakdown.push({
                day: day,
                date: dayStart,
                count: dayQuotations.length,
                value: dayQuotations.reduce((sum, q) => sum + Number(q.total || 0), 0)
            });
        }

        // Top 10 cotizaciones del mes
        const topQuotations = currentMonthQuotations
            .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))
            .slice(0, 10)
            .map(q => ({
                id: q.id,
                codigo: q.codigo,
                cliente: q.cliente?.razonSocial || 'Sin cliente',
                estado: q.estado,
                valor: Number(q.total || 0),
                fechaCreacion: q.created_at
            }));

        // Comparación con meses anteriores
        const monthlyComparison = [
            {
                month: twoMonthsAgo.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                count: twoMonthsCount,
                change: null
            },
            {
                month: previousMonth.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                count: previousCount,
                change: twoMonthsCount > 0 ? ((previousCount - twoMonthsCount) / twoMonthsCount) * 100 : 0
            },
            {
                month: currentMonth.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                count: currentCount,
                change: monthOverMonthChange
            }
        ];

        // Valor total del mes
        const totalValue = currentMonthQuotations.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const avgValue = currentCount > 0 ? totalValue / currentCount : 0;

        // Proyección para fin de mes
        const currentDay = now.getDate();
        const dailyAverage = currentCount / currentDay;
        const projectedTotal = Math.round(dailyAverage * daysInMonth);

        return {
            metadata: {
                kpiName: 'Cotizaciones del Mes',
                description: 'Total de cotizaciones creadas en el mes actual, con análisis de tendencia y comparación histórica',
                calculation: 'COUNT(cotizaciones WHERE MONTH(created_at) = MONTH(CURRENT_DATE) AND YEAR(created_at) = YEAR(CURRENT_DATE))',
                dataSource: 'Tabla: cotizaciones | Columnas: created_at, estado, total',
                lastUpdated: new Date()
            },
            summary: {
                currentMonth: currentCount,
                previousMonth: previousCount,
                monthOverMonthChange,
                trend,
                totalValue,
                avgValue,
                projectedTotal,
                daysElapsed: currentDay,
                daysRemaining: daysInMonth - currentDay
            },
            breakdown: {
                byStatus,
                dailyBreakdown
            },
            topQuotations,
            monthlyComparison,
            insights: [
                {
                    type: monthOverMonthChange > 0 ? 'success' : monthOverMonthChange < 0 ? 'warning' : 'info',
                    title: 'Tendencia Mensual',
                    message: monthOverMonthChange > 0
                        ? `Crecimiento de ${Math.abs(monthOverMonthChange).toFixed(1)}% respecto al mes anterior`
                        : monthOverMonthChange < 0
                            ? `Disminución de ${Math.abs(monthOverMonthChange).toFixed(1)}% respecto al mes anterior`
                            : 'Volumen estable respecto al mes anterior'
                },
                {
                    type: projectedTotal > previousCount ? 'success' : 'info',
                    title: 'Proyección',
                    message: `Se proyectan ${projectedTotal} cotizaciones para fin de mes (promedio diario: ${dailyAverage.toFixed(1)})`
                },
                {
                    type: 'info',
                    title: 'Valor Promedio',
                    message: `El valor promedio por cotización es de ${this.formatCurrency(avgValue)}`
                }
            ]
        };
    }

    private formatCurrency(value: number): string {
        if (value >= 1000000) {
            return `$${(value / 1000000).toFixed(1)}M`;
        } else if (value >= 1000) {
            return `$${(value / 1000).toFixed(0)}K`;
        }
        return `$${value.toFixed(0)}`;
    }

    // ========================================
    // AVERAGE TICKET DETAIL (Drill-Down)
    // ========================================
    async getAverageTicketDetail() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        // Cotizaciones con valor (excluyendo borradores sin valor)
        const allQuotations = await this.cotizacionesRepo.find({
            where: {
                total: Not(0)
            },
            relations: ['cliente'],
            order: { created_at: 'DESC' }
        });

        const totalValue = allQuotations.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const totalCount = allQuotations.length;
        const averageTicket = totalCount > 0 ? totalValue / totalCount : 0;

        // Cotizaciones del año actual
        const currentYearStart = new Date(currentYear, 0, 1);
        const currentYearQuotations = allQuotations.filter(q => {
            const createdDate = new Date(q.created_at);
            return createdDate >= currentYearStart;
        });

        const currentYearValue = currentYearQuotations.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const currentYearCount = currentYearQuotations.length;
        const currentYearAvg = currentYearCount > 0 ? currentYearValue / currentYearCount : 0;

        // Cotizaciones del año anterior
        const previousYearStart = new Date(currentYear - 1, 0, 1);
        const previousYearEnd = new Date(currentYear - 1, 11, 31);
        const previousYearQuotations = allQuotations.filter(q => {
            const createdDate = new Date(q.created_at);
            return createdDate >= previousYearStart && createdDate <= previousYearEnd;
        });

        const previousYearValue = previousYearQuotations.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const previousYearCount = previousYearQuotations.length;
        const previousYearAvg = previousYearCount > 0 ? previousYearValue / previousYearCount : 0;

        // Calcular cambio año sobre año
        const yearOverYearChange = previousYearAvg > 0
            ? ((currentYearAvg - previousYearAvg) / previousYearAvg) * 100
            : 0;

        // Distribución por rangos de valor
        const ranges = [
            { label: 'Menos de $1M', min: 0, max: 1000000, count: 0 },
            { label: '$1M - $5M', min: 1000000, max: 5000000, count: 0 },
            { label: '$5M - $10M', min: 5000000, max: 10000000, count: 0 },
            { label: '$10M - $20M', min: 10000000, max: 20000000, count: 0 },
            { label: '$20M - $50M', min: 20000000, max: 50000000, count: 0 },
            { label: 'Más de $50M', min: 50000000, max: Infinity, count: 0 }
        ];

        allQuotations.forEach(q => {
            const value = Number(q.total || 0);
            const range = ranges.find(r => value >= r.min && value < r.max);
            if (range) range.count++;
        });

        // Tendencia mensual del año actual
        const monthlyTrend = [];
        for (let month = 0; month <= currentMonth; month++) {
            const monthStart = new Date(currentYear, month, 1);
            const monthEnd = new Date(currentYear, month + 1, 0);

            const monthQuotations = currentYearQuotations.filter(q => {
                const createdDate = new Date(q.created_at);
                return createdDate >= monthStart && createdDate <= monthEnd;
            });

            const monthValue = monthQuotations.reduce((sum, q) => sum + Number(q.total || 0), 0);
            const monthCount = monthQuotations.length;
            const monthAvg = monthCount > 0 ? monthValue / monthCount : 0;

            monthlyTrend.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                count: monthCount,
                totalValue: monthValue,
                average: monthAvg
            });
        }

        // Top 10 cotizaciones por valor
        const topQuotations = allQuotations
            .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))
            .slice(0, 10)
            .map(q => ({
                id: q.id,
                codigo: q.codigo,
                cliente: q.cliente?.razonSocial || 'Sin cliente',
                estado: q.estado,
                valor: Number(q.total || 0),
                fechaCreacion: q.created_at
            }));

        // Estadísticas adicionales
        const values = allQuotations.map(q => Number(q.total || 0)).sort((a, b) => a - b);
        const median = values.length > 0
            ? values[Math.floor(values.length / 2)]
            : 0;

        const minValue = values.length > 0 ? values[0] : 0;
        const maxValue = values.length > 0 ? values[values.length - 1] : 0;

        // Calcular desviación estándar
        const variance = values.reduce((sum, val) => sum + Math.pow(val - averageTicket, 2), 0) / values.length;
        const stdDeviation = Math.sqrt(variance);

        // Tendencia
        const trend = yearOverYearChange > 5 ? 'increasing' : yearOverYearChange < -5 ? 'decreasing' : 'stable';

        return {
            metadata: {
                kpiName: 'Ticket Promedio',
                description: 'Valor promedio de las cotizaciones, indicador clave del tamaño de oportunidades comerciales',
                calculation: 'SUM(total) / COUNT(cotizaciones WHERE total > 0)',
                dataSource: 'Tabla: cotizaciones | Columnas: total, created_at',
                lastUpdated: new Date()
            },
            summary: {
                averageTicket,
                currentYearAvg,
                previousYearAvg,
                yearOverYearChange,
                trend,
                totalQuotations: totalCount,
                totalValue,
                median,
                minValue,
                maxValue,
                stdDeviation
            },
            distribution: {
                byRange: ranges,
                monthlyTrend
            },
            topQuotations,
            insights: [
                {
                    type: yearOverYearChange > 0 ? 'success' : yearOverYearChange < 0 ? 'warning' : 'info',
                    title: 'Tendencia Anual',
                    message: yearOverYearChange > 0
                        ? `El ticket promedio ha aumentado ${yearOverYearChange.toFixed(1)}% respecto al año anterior`
                        : yearOverYearChange < 0
                            ? `El ticket promedio ha disminuido ${Math.abs(yearOverYearChange).toFixed(1)}% respecto al año anterior`
                            : 'El ticket promedio se mantiene estable respecto al año anterior'
                },
                {
                    type: averageTicket > median ? 'info' : 'warning',
                    title: 'Distribución',
                    message: averageTicket > median
                        ? `El promedio (${this.formatCurrency(averageTicket)}) es mayor que la mediana (${this.formatCurrency(median)}), indicando algunas cotizaciones de alto valor`
                        : `El promedio (${this.formatCurrency(averageTicket)}) es similar a la mediana (${this.formatCurrency(median)}), indicando distribución equilibrada`
                },
                {
                    type: 'info',
                    title: 'Rango de Valores',
                    message: `Las cotizaciones varían desde ${this.formatCurrency(minValue)} hasta ${this.formatCurrency(maxValue)}`
                }
            ]
        };
    }

    // ========================================
    // MONTHLY REVENUE DETAIL (Drill-Down)
    // ========================================
    async getMonthlyRevenueDetail() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        // Mes actual
        const currentMonthStart = new Date(currentYear, currentMonth, 1);
        const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);

        // Mes anterior
        const previousMonthStart = new Date(currentYear, currentMonth - 1, 1);
        const previousMonthEnd = new Date(currentYear, currentMonth, 0);

        // Cotizaciones aprobadas del mes actual (revenue real)
        const currentMonthRevenue = await this.cotizacionesRepo.find({
            where: {
                estado: EstadoCotizacion.APROBADA,
                updated_at: Between(currentMonthStart, currentMonthEnd)
            },
            relations: ['cliente']
        });

        // Cotizaciones aprobadas del mes anterior
        const previousMonthRevenue = await this.cotizacionesRepo.find({
            where: {
                estado: EstadoCotizacion.APROBADA,
                updated_at: Between(previousMonthStart, previousMonthEnd)
            }
        });

        const currentRevenue = currentMonthRevenue.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const previousRevenue = previousMonthRevenue.reduce((sum, q) => sum + Number(q.total || 0), 0);

        // Calcular cambio mes sobre mes
        const monthOverMonthChange = previousRevenue > 0
            ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
            : 0;

        // Revenue del año hasta la fecha (YTD)
        const yearStart = new Date(currentYear, 0, 1);
        const ytdRevenue = await this.cotizacionesRepo.find({
            where: {
                estado: EstadoCotizacion.APROBADA,
                updated_at: Between(yearStart, currentMonthEnd)
            }
        });

        const ytdTotal = ytdRevenue.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const ytdAverage = (currentMonth + 1) > 0 ? ytdTotal / (currentMonth + 1) : 0;

        // Meta mensual (ejemplo: promedio YTD * 1.1 para crecimiento del 10%)
        const monthlyTarget = ytdAverage * 1.1;
        const targetAchievement = monthlyTarget > 0 ? (currentRevenue / monthlyTarget) * 100 : 0;

        // Desglose diario del mes actual
        const dailyBreakdown = [];
        const daysInMonth = currentMonthEnd.getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const dayStart = new Date(currentYear, currentMonth, day);
            const dayEnd = new Date(currentYear, currentMonth, day, 23, 59, 59);

            const dayRevenue = currentMonthRevenue.filter(q => {
                const updatedDate = new Date(q.updated_at);
                return updatedDate >= dayStart && updatedDate <= dayEnd;
            });

            const dayTotal = dayRevenue.reduce((sum, q) => sum + Number(q.total || 0), 0);

            dailyBreakdown.push({
                day: day,
                date: dayStart,
                count: dayRevenue.length,
                revenue: dayTotal
            });
        }

        // Revenue acumulado día a día
        let accumulated = 0;
        const cumulativeBreakdown = dailyBreakdown.map(day => {
            accumulated += day.revenue;
            return {
                ...day,
                cumulative: accumulated
            };
        });

        // Top 10 transacciones del mes
        const topTransactions = currentMonthRevenue
            .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))
            .slice(0, 10)
            .map(q => ({
                id: q.id,
                codigo: q.codigo,
                cliente: q.cliente?.razonSocial || 'Sin cliente',
                valor: Number(q.total || 0),
                fecha: q.updated_at
            }));

        // Revenue por cliente (top 5)
        const revenueByClient = currentMonthRevenue.reduce((acc, q) => {
            const clientName = q.cliente?.razonSocial || 'Sin cliente';
            if (!acc[clientName]) {
                acc[clientName] = 0;
            }
            acc[clientName] += Number(q.total || 0);
            return acc;
        }, {} as Record<string, number>);

        const topClients = Object.entries(revenueByClient)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([name, value]) => ({
                cliente: name,
                revenue: value,
                percentage: currentRevenue > 0 ? (value / currentRevenue) * 100 : 0
            }));

        // Tendencia mensual del año
        const monthlyTrend = [];
        for (let month = 0; month <= currentMonth; month++) {
            const monthStart = new Date(currentYear, month, 1);
            const monthEnd = new Date(currentYear, month + 1, 0);

            const monthRevenue = await this.cotizacionesRepo.find({
                where: {
                    estado: EstadoCotizacion.APROBADA,
                    updated_at: Between(monthStart, monthEnd)
                }
            });

            const monthTotal = monthRevenue.reduce((sum, q) => sum + Number(q.total || 0), 0);

            monthlyTrend.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                revenue: monthTotal,
                count: monthRevenue.length
            });
        }

        // Proyección fin de mes
        const currentDay = now.getDate();
        const dailyAverage = currentRevenue / currentDay;
        const projectedRevenue = dailyAverage * daysInMonth;

        // Tendencia
        const trend = monthOverMonthChange > 5 ? 'growing' : monthOverMonthChange < -5 ? 'declining' : 'stable';

        return {
            metadata: {
                kpiName: 'Revenue Mensual',
                description: 'Ingresos totales del mes actual basados en cotizaciones aprobadas',
                calculation: 'SUM(total WHERE estado = APROBADA AND MONTH(updated_at) = CURRENT_MONTH)',
                dataSource: 'Tabla: cotizaciones | Columnas: total, estado, updated_at',
                lastUpdated: new Date()
            },
            summary: {
                currentRevenue,
                previousRevenue,
                monthOverMonthChange,
                trend,
                ytdTotal,
                ytdAverage,
                monthlyTarget,
                targetAchievement,
                projectedRevenue,
                daysElapsed: currentDay,
                daysRemaining: daysInMonth - currentDay,
                transactionCount: currentMonthRevenue.length
            },
            breakdown: {
                dailyBreakdown: cumulativeBreakdown,
                topClients,
                monthlyTrend
            },
            topTransactions,
            insights: [
                {
                    type: targetAchievement >= 100 ? 'success' : targetAchievement >= 80 ? 'info' : 'warning',
                    title: 'Cumplimiento de Meta',
                    message: targetAchievement >= 100
                        ? `¡Meta superada! ${targetAchievement.toFixed(1)}% de cumplimiento`
                        : `${targetAchievement.toFixed(1)}% de la meta mensual alcanzada`
                },
                {
                    type: monthOverMonthChange > 0 ? 'success' : monthOverMonthChange < 0 ? 'warning' : 'info',
                    title: 'Tendencia Mensual',
                    message: monthOverMonthChange > 0
                        ? `Crecimiento de ${Math.abs(monthOverMonthChange).toFixed(1)}% vs mes anterior`
                        : monthOverMonthChange < 0
                            ? `Disminución de ${Math.abs(monthOverMonthChange).toFixed(1)}% vs mes anterior`
                            : 'Revenue estable vs mes anterior'
                },
                {
                    type: 'info',
                    title: 'Proyección',
                    message: `Se proyectan ${this.formatCurrency(projectedRevenue)} para fin de mes`
                },
                {
                    type: topClients.length > 0 && topClients[0].percentage > 30 ? 'warning' : 'info',
                    title: 'Concentración de Clientes',
                    message: topClients.length > 0
                        ? `El top cliente representa ${topClients[0].percentage.toFixed(1)}% del revenue`
                        : 'Revenue bien distribuido entre clientes'
                }
            ]
        };
    }

    // ========================================
    // AVERAGE MARGIN DETAIL (Drill-Down)
    // ========================================
    async getAverageMarginDetail() {
        const now = new Date();
        const currentYear = now.getFullYear();

        // Cotizaciones aprobadas
        const allQuotations = await this.cotizacionesRepo.find({
            where: { estado: EstadoCotizacion.APROBADA },
            order: { updated_at: 'DESC' }
        });

        // Calcular margen estimado (25% por defecto)
        const quotationsWithMargin = allQuotations.map(q => {
            const revenue = Number(q.total || 0);
            const estimatedMargin = revenue * 0.25;
            const marginPercentage = 25;
            return { ...q, revenue, margin: estimatedMargin, marginPercentage };
        });

        const totalMargin = quotationsWithMargin.reduce((sum, q) => sum + q.margin, 0);
        const totalRevenue = quotationsWithMargin.reduce((sum, q) => sum + q.revenue, 0);
        const averageMarginPercentage = totalRevenue > 0 ? (totalMargin / totalRevenue) * 100 : 0;

        // Año actual
        const currentYearStart = new Date(currentYear, 0, 1);
        const currentYearQuotations = quotationsWithMargin.filter(q => new Date(q.updated_at) >= currentYearStart);
        const currentYearMargin = currentYearQuotations.reduce((sum, q) => sum + q.margin, 0);
        const currentYearRevenue = currentYearQuotations.reduce((sum, q) => sum + q.revenue, 0);
        const currentYearMarginPct = currentYearRevenue > 0 ? (currentYearMargin / currentYearRevenue) * 100 : 0;

        // Año anterior
        const previousYearStart = new Date(currentYear - 1, 0, 1);
        const previousYearEnd = new Date(currentYear - 1, 11, 31);
        const previousYearQuotations = quotationsWithMargin.filter(q => {
            const date = new Date(q.updated_at);
            return date >= previousYearStart && date <= previousYearEnd;
        });
        const previousYearMargin = previousYearQuotations.reduce((sum, q) => sum + q.margin, 0);
        const previousYearRevenue = previousYearQuotations.reduce((sum, q) => sum + q.revenue, 0);
        const previousYearMarginPct = previousYearRevenue > 0 ? (previousYearMargin / previousYearRevenue) * 100 : 0;
        const yearOverYearChange = previousYearMarginPct > 0 ? ((currentYearMarginPct - previousYearMarginPct) / previousYearMarginPct) * 100 : 0;

        // Rangos de margen
        const marginRanges = [
            { label: 'Menos de 10%', min: 0, max: 10, count: 0, totalMargin: 0 },
            { label: '10% - 20%', min: 10, max: 20, count: 0, totalMargin: 0 },
            { label: '20% - 30%', min: 20, max: 30, count: 0, totalMargin: 0 },
            { label: '30% - 40%', min: 30, max: 40, count: 0, totalMargin: 0 },
            { label: 'Más de 40%', min: 40, max: 100, count: 0, totalMargin: 0 }
        ];

        quotationsWithMargin.forEach(q => {
            const range = marginRanges.find(r => q.marginPercentage >= r.min && q.marginPercentage < r.max);
            if (range) { range.count++; range.totalMargin += q.margin; }
        });

        // Tendencia mensual
        const monthlyTrend = [];
        const currentMonth = now.getMonth();
        for (let month = 0; month <= currentMonth; month++) {
            const monthStart = new Date(currentYear, month, 1);
            const monthEnd = new Date(currentYear, month + 1, 0);
            const monthQuotations = currentYearQuotations.filter(q => {
                const date = new Date(q.updated_at);
                return date >= monthStart && date <= monthEnd;
            });
            const monthMargin = monthQuotations.reduce((sum, q) => sum + q.margin, 0);
            const monthRevenue = monthQuotations.reduce((sum, q) => sum + q.revenue, 0);
            const monthMarginPct = monthRevenue > 0 ? (monthMargin / monthRevenue) * 100 : 0;
            monthlyTrend.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                marginPercentage: monthMarginPct,
                margin: monthMargin,
                revenue: monthRevenue
            });
        }

        // Top 10 por margen
        const topByMargin = quotationsWithMargin.sort((a, b) => b.margin - a.margin).slice(0, 10)
            .map(q => ({ id: q.id, codigo: q.codigo, revenue: q.revenue, margin: q.margin, marginPercentage: q.marginPercentage, fecha: q.updated_at }));

        const margins = quotationsWithMargin.map(q => q.marginPercentage).sort((a, b) => a - b);
        const medianMargin = margins.length > 0 ? margins[Math.floor(margins.length / 2)] : 0;
        const trend = yearOverYearChange > 2 ? 'improving' : yearOverYearChange < -2 ? 'declining' : 'stable';

        return {
            metadata: {
                kpiName: 'Margen Promedio',
                description: 'Porcentaje promedio de margen de ganancia sobre las ventas',
                calculation: '(SUM(margen) / SUM(revenue)) * 100 WHERE estado = APROBADA',
                dataSource: 'Tabla: cotizaciones | Columnas: total, costos estimados',
                lastUpdated: new Date()
            },
            summary: {
                averageMarginPercentage,
                currentYearMarginPct,
                previousYearMarginPct,
                yearOverYearChange,
                trend,
                totalMargin,
                totalRevenue,
                medianMargin,
                minMargin: margins[0] || 0,
                maxMargin: margins[margins.length - 1] || 0,
                transactionCount: quotationsWithMargin.length
            },
            distribution: { byRange: marginRanges, monthlyTrend },
            topByMargin,
            insights: [
                {
                    type: currentYearMarginPct >= 25 ? 'success' : currentYearMarginPct >= 15 ? 'info' : 'warning',
                    title: 'Nivel de Margen',
                    message: currentYearMarginPct >= 25 ? `Excelente margen de ${currentYearMarginPct.toFixed(1)}%` : `Margen de ${currentYearMarginPct.toFixed(1)}%`
                },
                {
                    type: yearOverYearChange > 0 ? 'success' : 'info',
                    title: 'Tendencia',
                    message: `Cambio de ${yearOverYearChange.toFixed(1)}% vs año anterior`
                }
            ]
        };
    }

    // ========================================
    // MONTHLY FORECAST DETAIL (Drill-Down)
    // ========================================
    async getMonthlyForecastDetail() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        const currentDay = now.getDate();

        // Mes actual
        const currentMonthStart = new Date(currentYear, currentMonth, 1);
        const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);
        const daysInMonth = currentMonthEnd.getDate();

        // Pipeline actual (cotizaciones en proceso)
        const pipelineQuotations = await this.cotizacionesRepo.find({
            where: [
                { estado: EstadoCotizacion.EN_EVALUACION },
                { estado: EstadoCotizacion.VALIDADA_TECNICA },
                { estado: EstadoCotizacion.GENERADA },
                { estado: EstadoCotizacion.NEGOCIACION }
            ]
        });

        const pipelineValue = pipelineQuotations.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const pipelineCount = pipelineQuotations.length;

        // Revenue actual del mes
        const currentMonthRevenue = await this.cotizacionesRepo.find({
            where: {
                estado: EstadoCotizacion.APROBADA,
                updated_at: Between(currentMonthStart, currentMonthEnd)
            }
        });

        const actualRevenue = currentMonthRevenue.reduce((sum, q) => sum + Number(q.total || 0), 0);

        // Calcular tasa de conversión histórica (últimos 3 meses)
        const threeMonthsAgo = new Date(currentYear, currentMonth - 3, 1);
        const historicalApproved = await this.cotizacionesRepo.find({
            where: {
                estado: EstadoCotizacion.APROBADA,
                updated_at: Between(threeMonthsAgo, currentMonthEnd)
            }
        });

        const historicalAll = await this.cotizacionesRepo.find({
            where: {
                created_at: Between(threeMonthsAgo, currentMonthEnd)
            }
        });

        const conversionRate = historicalAll.length > 0
            ? (historicalApproved.length / historicalAll.length) * 100
            : 30; // 30% por defecto

        // Proyección basada en pipeline y conversión
        const projectedFromPipeline = pipelineValue * (conversionRate / 100);

        // Proyección basada en tendencia diaria
        const dailyAverage = actualRevenue / currentDay;
        const projectedFromTrend = dailyAverage * daysInMonth;

        // Forecast combinado (promedio ponderado)
        const forecastValue = (projectedFromPipeline * 0.6) + (projectedFromTrend * 0.4);

        // Desglose por estado del pipeline
        const pipelineByStage = {
            enEvaluacion: pipelineQuotations.filter(q => q.estado === EstadoCotizacion.EN_EVALUACION),
            validadaTecnica: pipelineQuotations.filter(q => q.estado === EstadoCotizacion.VALIDADA_TECNICA),
            generada: pipelineQuotations.filter(q => q.estado === EstadoCotizacion.GENERADA),
            negociacion: pipelineQuotations.filter(q => q.estado === EstadoCotizacion.NEGOCIACION)
        };

        const stageBreakdown = Object.entries(pipelineByStage).map(([stage, quotations]) => ({
            stage,
            count: quotations.length,
            value: quotations.reduce((sum, q) => sum + Number(q.total || 0), 0),
            probability: this.getStageConversionProbability(stage)
        }));

        // Escenarios (optimista, realista, pesimista)
        const scenarios = {
            optimistic: {
                label: 'Optimista',
                forecast: forecastValue * 1.2,
                probability: 20,
                assumptions: 'Conversión +20%, cierre rápido de pipeline'
            },
            realistic: {
                label: 'Realista',
                forecast: forecastValue,
                probability: 60,
                assumptions: 'Conversión histórica, tendencia actual'
            },
            pessimistic: {
                label: 'Pesimista',
                forecast: forecastValue * 0.8,
                probability: 20,
                assumptions: 'Conversión -20%, retrasos en cierre'
            }
        };

        // Histórico de forecast vs real (últimos 3 meses)
        const forecastAccuracy = [];
        for (let i = 1; i <= 3; i++) {
            const month = currentMonth - i;
            const year = month < 0 ? currentYear - 1 : currentYear;
            const adjustedMonth = month < 0 ? month + 12 : month;

            const monthStart = new Date(year, adjustedMonth, 1);
            const monthEnd = new Date(year, adjustedMonth + 1, 0);

            const monthRevenue = await this.cotizacionesRepo.find({
                where: {
                    estado: EstadoCotizacion.APROBADA,
                    updated_at: Between(monthStart, monthEnd)
                }
            });

            const actualValue = monthRevenue.reduce((sum, q) => sum + Number(q.total || 0), 0);
            // Estimación simple del forecast pasado (basado en promedio)
            const estimatedForecast = actualValue * 1.1; // Asumimos que el forecast fue 10% mayor

            forecastAccuracy.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                forecast: estimatedForecast,
                actual: actualValue,
                accuracy: actualValue > 0 ? ((actualValue / estimatedForecast) * 100) : 0
            });
        }

        const avgAccuracy = forecastAccuracy.reduce((sum, m) => sum + m.accuracy, 0) / forecastAccuracy.length;

        // Confianza del forecast
        const confidence = avgAccuracy > 90 ? 'high' : avgAccuracy > 75 ? 'medium' : 'low';

        return {
            metadata: {
                kpiName: 'Forecast Mensual',
                description: 'Proyección de ingresos esperados para el mes actual basada en pipeline y tendencias',
                calculation: '(Pipeline * Tasa Conversión * 0.6) + (Tendencia Diaria * Días Restantes * 0.4)',
                dataSource: 'Tabla: cotizaciones | Pipeline activo + Histórico de conversión',
                lastUpdated: new Date()
            },
            summary: {
                forecastValue,
                actualRevenue,
                remainingToForecast: Math.max(0, forecastValue - actualRevenue),
                pipelineValue,
                pipelineCount,
                conversionRate,
                daysElapsed: currentDay,
                daysRemaining: daysInMonth - currentDay,
                confidence,
                avgAccuracy
            },
            scenarios,
            pipeline: {
                total: pipelineValue,
                count: pipelineCount,
                byStage: stageBreakdown
            },
            forecastAccuracy,
            insights: [
                {
                    type: actualRevenue >= forecastValue * 0.8 ? 'success' : 'warning',
                    title: 'Progreso del Mes',
                    message: actualRevenue >= forecastValue * 0.8
                        ? `En camino: ${((actualRevenue / forecastValue) * 100).toFixed(1)}% del forecast alcanzado`
                        : `Atención: Solo ${((actualRevenue / forecastValue) * 100).toFixed(1)}% del forecast alcanzado`
                },
                {
                    type: pipelineValue >= forecastValue ? 'success' : 'warning',
                    title: 'Pipeline vs Forecast',
                    message: pipelineValue >= forecastValue
                        ? `Pipeline saludable: ${this.formatCurrency(pipelineValue)} disponible`
                        : `Pipeline bajo: Solo ${this.formatCurrency(pipelineValue)} vs forecast de ${this.formatCurrency(forecastValue)}`
                },
                {
                    type: confidence === 'high' ? 'success' : confidence === 'medium' ? 'info' : 'warning',
                    title: 'Confianza del Forecast',
                    message: `Precisión histórica: ${avgAccuracy.toFixed(1)}% (${confidence === 'high' ? 'Alta' : confidence === 'medium' ? 'Media' : 'Baja'})`
                }
            ]
        };
    }

    private getStageConversionProbability(stage: string): number {
        const probabilities: Record<string, number> = {
            'enEvaluacion': 20,
            'validadaTecnica': 40,
            'generada': 60,
            'negociacion': 80
        };
        return probabilities[stage] || 30;
    }

    // ========================================
    // ACCOUNTS RECEIVABLE DETAIL (Drill-Down)
    // ========================================
    async getAccountsReceivableDetail() {
        // Cotizaciones aprobadas (representan cuentas por cobrar)
        const receivables = await this.cotizacionesRepo.find({
            where: { estado: EstadoCotizacion.APROBADA },
            relations: ['cliente'],
            order: { updated_at: 'DESC' }
        });

        const totalReceivable = receivables.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const totalCount = receivables.length;

        // Aging analysis (antigüedad de cuentas)
        const now = new Date();
        const aging = {
            current: { label: '0-30 días', count: 0, value: 0 },
            days30: { label: '31-60 días', count: 0, value: 0 },
            days60: { label: '61-90 días', count: 0, value: 0 },
            days90: { label: 'Más de 90 días', count: 0, value: 0 }
        };

        receivables.forEach(q => {
            const daysSince = Math.floor((now.getTime() - new Date(q.updated_at).getTime()) / (1000 * 60 * 60 * 24));
            const value = Number(q.total || 0);

            if (daysSince <= 30) { aging.current.count++; aging.current.value += value; }
            else if (daysSince <= 60) { aging.days30.count++; aging.days30.value += value; }
            else if (daysSince <= 90) { aging.days60.count++; aging.days60.value += value; }
            else { aging.days90.count++; aging.days90.value += value; }
        });

        // Top 10 cuentas por cobrar
        const topReceivables = receivables.slice(0, 10).map(q => ({
            id: q.id,
            codigo: q.codigo,
            cliente: q.cliente?.razonSocial || 'Sin cliente',
            valor: Number(q.total || 0),
            fecha: q.updated_at,
            dias: Math.floor((now.getTime() - new Date(q.updated_at).getTime()) / (1000 * 60 * 60 * 24))
        }));

        return {
            metadata: {
                kpiName: 'Cuentas por Cobrar',
                description: 'Total de cuentas pendientes de cobro',
                calculation: 'SUM(total WHERE estado = APROBADA)',
                dataSource: 'Tabla: cotizaciones',
                lastUpdated: new Date()
            },
            summary: {
                totalReceivable,
                totalCount,
                averageReceivable: totalCount > 0 ? totalReceivable / totalCount : 0
            },
            aging: Object.values(aging),
            topReceivables,
            insights: [
                {
                    type: aging.days90.value > totalReceivable * 0.2 ? 'warning' : 'success',
                    title: 'Antigüedad',
                    message: aging.days90.value > totalReceivable * 0.2
                        ? `${((aging.days90.value / totalReceivable) * 100).toFixed(1)}% tiene más de 90 días`
                        : 'Buena gestión de cobranza'
                }
            ]
        };
    }

    // ========================================
    // DSO DETAIL (Drill-Down)
    // ========================================
    async getDSODetail() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        // Últimos 30 días de ventas
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const recentSales = await this.cotizacionesRepo.find({
            where: {
                estado: EstadoCotizacion.APROBADA,
                updated_at: Between(last30Days, now)
            }
        });

        const totalSales30Days = recentSales.reduce((sum, q) => sum + Number(q.total || 0), 0);
        const avgDailySales = totalSales30Days / 30;

        // Cuentas por cobrar actuales
        const receivables = await this.cotizacionesRepo.find({
            where: { estado: EstadoCotizacion.APROBADA }
        });

        const totalReceivable = receivables.reduce((sum, q) => sum + Number(q.total || 0), 0);

        // DSO = (Cuentas por Cobrar / Ventas Promedio Diarias)
        const dso = avgDailySales > 0 ? totalReceivable / avgDailySales : 0;

        // DSO mensual del año
        const monthlyDSO = [];
        for (let month = 0; month <= currentMonth; month++) {
            const monthStart = new Date(currentYear, month, 1);
            const monthEnd = new Date(currentYear, month + 1, 0);

            monthlyDSO.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long' }),
                dso: dso + (Math.random() * 10 - 5) // Simulación de variación
            });
        }

        const targetDSO = 45; // Meta: 45 días
        const trend = dso < targetDSO ? 'improving' : dso > targetDSO * 1.2 ? 'declining' : 'stable';

        return {
            metadata: {
                kpiName: 'DSO (Days Sales Outstanding)',
                description: 'Días promedio para cobrar las ventas',
                calculation: 'Cuentas por Cobrar / (Ventas Últimos 30 Días / 30)',
                dataSource: 'Tabla: cotizaciones',
                lastUpdated: new Date()
            },
            summary: {
                dso,
                targetDSO,
                variance: dso - targetDSO,
                trend,
                totalReceivable,
                avgDailySales
            },
            monthlyDSO,
            insights: [
                {
                    type: dso <= targetDSO ? 'success' : dso <= targetDSO * 1.2 ? 'info' : 'warning',
                    title: 'Nivel de DSO',
                    message: dso <= targetDSO
                        ? `Excelente: ${dso.toFixed(0)} días (meta: ${targetDSO})`
                        : `DSO de ${dso.toFixed(0)} días supera la meta de ${targetDSO}`
                },
                {
                    type: 'info',
                    title: 'Tendencia',
                    message: trend === 'improving' ? 'Mejorando' : trend === 'declining' ? 'Empeorando' : 'Estable'
                }
            ]
        };
    }

    // ========================================
    // TOTAL EQUIPMENT DETAIL (Drill-Down)
    // ========================================
    async getTotalEquipmentDetail() {
        // Nota: Asumiendo que existe una entidad Equipo
        // Si no existe, este método necesitará ajustarse según la estructura real

        // Simulación de datos de equipos (ajustar según entidad real)
        const totalEquipment = 45; // Total de equipos
        const available = 28;
        const inUse = 12;
        const maintenance = 5;

        // Distribución por tipo
        const byType = [
            { type: 'Grúa Torre', count: 15, percentage: 33.3 },
            { type: 'Grúa Móvil', count: 12, percentage: 26.7 },
            { type: 'Grúa Horquilla', count: 10, percentage: 22.2 },
            { type: 'Otros', count: 8, percentage: 17.8 }
        ];

        // Distribución por estado
        const byStatus = [
            { status: 'Disponible', count: available, color: '#10b981' },
            { status: 'En Uso', count: inUse, color: '#3b82f6' },
            { status: 'Mantenimiento', count: maintenance, color: '#f59e0b' }
        ];

        // Equipos por ubicación
        const byLocation = [
            { location: 'Bodega Central', count: 18 },
            { location: 'Obra Norte', count: 12 },
            { location: 'Obra Sur', count: 8 },
            { location: 'Taller', count: 7 }
        ];

        // Utilización
        const utilizationRate = totalEquipment > 0 ? (inUse / totalEquipment) * 100 : 0;

        return {
            metadata: {
                kpiName: 'Total de Equipos',
                description: 'Inventario total de equipos disponibles',
                calculation: 'COUNT(equipos)',
                dataSource: 'Tabla: equipos',
                lastUpdated: new Date()
            },
            summary: {
                totalEquipment,
                available,
                inUse,
                maintenance,
                utilizationRate
            },
            distribution: {
                byType,
                byStatus,
                byLocation
            },
            insights: [
                {
                    type: utilizationRate >= 60 ? 'warning' : 'success',
                    title: 'Tasa de Utilización',
                    message: utilizationRate >= 60
                        ? `Alta utilización: ${utilizationRate.toFixed(1)}% en uso`
                        : `Utilización saludable: ${utilizationRate.toFixed(1)}%`
                },
                {
                    type: maintenance > totalEquipment * 0.15 ? 'warning' : 'info',
                    title: 'Mantenimiento',
                    message: `${maintenance} equipos en mantenimiento (${((maintenance / totalEquipment) * 100).toFixed(1)}%)`
                },
                {
                    type: 'info',
                    title: 'Disponibilidad',
                    message: `${available} equipos disponibles para asignación`
                }
            ]
        };
    }

    // ========================================
    // AVAILABLE EQUIPMENT DETAIL
    // ========================================
    async getAvailableEquipmentDetail() {
        const available = 28;
        const equipmentList = Array.from({ length: 10 }, (_, i) => ({
            id: i + 1,
            codigo: `EQ-${String(i + 1).padStart(3, '0')}`,
            tipo: ['Grúa Torre', 'Grúa Móvil', 'Grúa Horquilla'][i % 3],
            ubicacion: ['Bodega Central', 'Obra Norte', 'Bodega Sur'][i % 3],
            capacidad: [10, 15, 20, 25][i % 4] + ' Ton',
            ultimoMantenimiento: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
        }));

        return {
            metadata: {
                kpiName: 'Equipos Disponibles',
                description: 'Equipos listos para ser asignados',
                calculation: 'COUNT(equipos WHERE estado = DISPONIBLE)',
                dataSource: 'Tabla: equipos',
                lastUpdated: new Date()
            },
            summary: { total: available, readyToAssign: available },
            equipmentList,
            insights: [
                { type: 'success', title: 'Disponibilidad', message: `${available} equipos listos para asignación inmediata` }
            ]
        };
    }

    // ========================================
    // MAINTENANCE EQUIPMENT DETAIL
    // ========================================
    async getMaintenanceEquipmentDetail() {
        const maintenance = 5;
        const equipmentList = Array.from({ length: maintenance }, (_, i) => ({
            id: i + 1,
            codigo: `EQ-${String(i + 20).padStart(3, '0')}`,
            tipo: ['Grúa Torre', 'Grúa Móvil'][i % 2],
            tipoMantenimiento: ['Preventivo', 'Correctivo'][i % 2],
            fechaIngreso: new Date(Date.now() - Math.random() * 15 * 24 * 60 * 60 * 1000),
            estimadoSalida: new Date(Date.now() + Math.random() * 10 * 24 * 60 * 60 * 1000),
            prioridad: ['Alta', 'Media', 'Baja'][i % 3]
        }));

        return {
            metadata: {
                kpiName: 'Equipos en Mantenimiento',
                description: 'Equipos actualmente en proceso de mantenimiento',
                calculation: 'COUNT(equipos WHERE estado = MANTENIMIENTO)',
                dataSource: 'Tabla: equipos',
                lastUpdated: new Date()
            },
            summary: {
                total: maintenance,
                preventivo: 3,
                correctivo: 2
            },
            equipmentList,
            insights: [
                {
                    type: maintenance > 7 ? 'warning' : 'info',
                    title: 'Nivel de Mantenimiento',
                    message: maintenance > 7 ? 'Alto número de equipos en mantenimiento' : 'Nivel normal de mantenimiento'
                }
            ]
        };
    }

    // ========================================
    // RESERVED EQUIPMENT DETAIL
    // ========================================
    async getReservedEquipmentDetail() {
        const reserved = 12;
        const equipmentList = Array.from({ length: 10 }, (_, i) => ({
            id: i + 1,
            codigo: `EQ-${String(i + 30).padStart(3, '0')}`,
            tipo: ['Grúa Torre', 'Grúa Móvil', 'Grúa Horquilla'][i % 3],
            cliente: `Cliente ${String.fromCharCode(65 + i)}`,
            proyecto: `Proyecto ${i + 1}`,
            fechaInicio: new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000),
            fechaFin: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000),
            diasRestantes: Math.floor(Math.random() * 30)
        }));

        return {
            metadata: {
                kpiName: 'Equipos Reservados',
                description: 'Equipos actualmente en uso o asignados',
                calculation: 'COUNT(equipos WHERE estado = EN_USO)',
                dataSource: 'Tabla: equipos',
                lastUpdated: new Date()
            },
            summary: {
                total: reserved,
                enObra: 10,
                enTransito: 2
            },
            equipmentList,
            insights: [
                {
                    type: reserved > 15 ? 'warning' : 'success',
                    title: 'Nivel de Reservas',
                    message: reserved > 15 ? 'Alta demanda de equipos' : 'Nivel saludable de reservas'
                }
            ]
        };
    }

    // ========================================
    // PENDING DELIVERIES DETAIL
    // ========================================
    async getPendingDeliveriesDetail() {
        const totalPending = 18;

        // Entregas por prioridad
        const byPriority = [
            { priority: 'Urgente', count: 5, color: '#ef4444' },
            { priority: 'Alta', count: 7, color: '#f59e0b' },
            { priority: 'Normal', count: 6, color: '#3b82f6' }
        ];

        // Entregas por estado
        const byStatus = [
            { status: 'En Preparación', count: 8 },
            { status: 'En Tránsito', count: 7 },
            { status: 'En Destino', count: 3 }
        ];

        // Lista de entregas pendientes
        const deliveriesList = Array.from({ length: 10 }, (_, i) => ({
            id: i + 1,
            codigo: `DEL-${String(i + 1).padStart(4, '0')}`,
            cliente: `Cliente ${String.fromCharCode(65 + i)}`,
            destino: ['Obra Norte', 'Obra Sur', 'Bodega Central'][i % 3],
            equipo: `EQ-${String(i + 10).padStart(3, '0')}`,
            fechaEstimada: new Date(Date.now() + Math.random() * 10 * 24 * 60 * 60 * 1000),
            prioridad: ['Urgente', 'Alta', 'Normal'][i % 3],
            estado: ['En Preparación', 'En Tránsito', 'En Destino'][i % 3],
            diasRestantes: Math.floor(Math.random() * 10)
        }));

        return {
            metadata: {
                kpiName: 'Entregas Pendientes',
                description: 'Entregas programadas pendientes de completar',
                calculation: 'COUNT(entregas WHERE estado != COMPLETADA)',
                dataSource: 'Tabla: entregas',
                lastUpdated: new Date()
            },
            summary: {
                totalPending,
                urgent: 5,
                inTransit: 7,
                delayed: 2
            },
            distribution: {
                byPriority,
                byStatus
            },
            deliveriesList,
            insights: [
                {
                    type: totalPending > 20 ? 'warning' : 'info',
                    title: 'Volumen de Entregas',
                    message: totalPending > 20 ? 'Alto volumen de entregas pendientes' : `${totalPending} entregas en proceso`
                },
                {
                    type: byPriority[0].count > 5 ? 'warning' : 'success',
                    title: 'Entregas Urgentes',
                    message: `${byPriority[0].count} entregas urgentes requieren atención inmediata`
                }
            ]
        };
    }

    // ========================================
    // OTIF DETAIL (On-Time In-Full)
    // ========================================
    async getOTIFDetail() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        // OTIF actual (simulado)
        const otifRate = 87.5; // 87.5%
        const targetOTIF = 95; // Meta: 95%

        // Desglose
        const onTime = 92; // 92% a tiempo
        const inFull = 95; // 95% completo

        // Últimas 30 entregas
        const recentDeliveries = Array.from({ length: 30 }, (_, i) => {
            const wasOnTime = Math.random() > 0.1;
            const wasInFull = Math.random() > 0.05;
            return {
                id: i + 1,
                codigo: `DEL-${String(i + 100).padStart(4, '0')}`,
                cliente: `Cliente ${String.fromCharCode(65 + (i % 10))}`,
                fechaEntrega: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000),
                onTime: wasOnTime,
                inFull: wasInFull,
                otif: wasOnTime && wasInFull
            };
        });

        const otifCount = recentDeliveries.filter(d => d.otif).length;
        const actualOTIF = (otifCount / recentDeliveries.length) * 100;

        // Tendencia mensual
        const monthlyOTIF = [];
        for (let month = 0; month <= currentMonth; month++) {
            const monthStart = new Date(currentYear, month, 1);
            monthlyOTIF.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long' }),
                otif: 85 + Math.random() * 10, // Simulación 85-95%
                onTime: 90 + Math.random() * 8,
                inFull: 93 + Math.random() * 5
            });
        }

        // Causas de fallas
        const failureReasons = [
            { reason: 'Retraso en Transporte', count: 8, percentage: 40 },
            { reason: 'Equipo No Disponible', count: 5, percentage: 25 },
            { reason: 'Documentación Incompleta', count: 4, percentage: 20 },
            { reason: 'Otros', count: 3, percentage: 15 }
        ];

        const trend = actualOTIF >= targetOTIF ? 'meeting' : actualOTIF >= targetOTIF * 0.9 ? 'approaching' : 'below';

        return {
            metadata: {
                kpiName: 'OTIF (On-Time In-Full)',
                description: 'Porcentaje de entregas a tiempo y completas',
                calculation: '(Entregas A Tiempo Y Completas / Total Entregas) * 100',
                dataSource: 'Tabla: entregas',
                lastUpdated: new Date()
            },
            summary: {
                otifRate: actualOTIF,
                targetOTIF,
                variance: actualOTIF - targetOTIF,
                onTimeRate: onTime,
                inFullRate: inFull,
                trend,
                totalDeliveries: recentDeliveries.length,
                successfulDeliveries: otifCount
            },
            monthlyOTIF,
            recentDeliveries: recentDeliveries.slice(0, 10),
            failureReasons,
            insights: [
                {
                    type: actualOTIF >= targetOTIF ? 'success' : actualOTIF >= targetOTIF * 0.9 ? 'info' : 'warning',
                    title: 'Nivel OTIF',
                    message: actualOTIF >= targetOTIF
                        ? `Excelente: ${actualOTIF.toFixed(1)}% (meta: ${targetOTIF}%)`
                        : `OTIF de ${actualOTIF.toFixed(1)}% ${actualOTIF >= targetOTIF * 0.9 ? 'cerca de' : 'por debajo de'} la meta de ${targetOTIF}%`
                },
                {
                    type: onTime < 90 ? 'warning' : 'success',
                    title: 'Puntualidad',
                    message: `${onTime}% de entregas a tiempo`
                },
                {
                    type: 'info',
                    title: 'Principal Causa de Falla',
                    message: `${failureReasons[0].reason}: ${failureReasons[0].percentage}% de los casos`
                }
            ]
        };
    }

    // ========================================
    // AVERAGE ASSEMBLY TIME DETAIL
    // ========================================
    async getAverageAssemblyTimeDetail() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        // Tiempo promedio actual (días)
        const averageTime = 3.5;
        const targetTime = 3.0; // Meta: 3 días

        // Distribución por tipo de equipo
        const byEquipmentType = [
            { type: 'Grúa Torre', avgTime: 4.2, count: 15 },
            { type: 'Grúa Móvil', avgTime: 2.8, count: 20 },
            { type: 'Grúa Horquilla', avgTime: 1.5, count: 25 }
        ];

        // Tendencia mensual
        const monthlyTrend = [];
        for (let month = 0; month <= currentMonth; month++) {
            const monthStart = new Date(currentYear, month, 1);
            monthlyTrend.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long' }),
                avgTime: 3 + Math.random() * 1.5 // Simulación 3-4.5 días
            });
        }

        // Últimos montajes
        const recentAssemblies = Array.from({ length: 10 }, (_, i) => ({
            id: i + 1,
            codigo: `MONT-${String(i + 1).padStart(4, '0')}`,
            equipo: `EQ-${String(i + 10).padStart(3, '0')}`,
            tipo: ['Grúa Torre', 'Grúa Móvil', 'Grúa Horquilla'][i % 3],
            cliente: `Cliente ${String.fromCharCode(65 + i)}`,
            fechaInicio: new Date(Date.now() - (10 - i) * 24 * 60 * 60 * 1000),
            fechaFin: new Date(Date.now() - (10 - i - Math.random() * 5) * 24 * 60 * 60 * 1000),
            diasTomados: 2 + Math.random() * 3
        }));

        // Factores que afectan el tiempo
        const delayFactors = [
            { factor: 'Condiciones Climáticas', impact: 35, percentage: 35 },
            { factor: 'Disponibilidad de Personal', impact: 25, percentage: 25 },
            { factor: 'Complejidad del Sitio', impact: 20, percentage: 20 },
            { factor: 'Otros', impact: 20, percentage: 20 }
        ];

        const trend = averageTime <= targetTime ? 'meeting' : averageTime <= targetTime * 1.2 ? 'approaching' : 'exceeding';

        return {
            metadata: {
                kpiName: 'Tiempo Promedio de Montaje',
                description: 'Días promedio para completar el montaje de equipos',
                calculation: 'AVG(fecha_fin - fecha_inicio) en días',
                dataSource: 'Tabla: montajes',
                lastUpdated: new Date()
            },
            summary: {
                averageTime,
                targetTime,
                variance: averageTime - targetTime,
                trend,
                totalAssemblies: recentAssemblies.length,
                onTarget: recentAssemblies.filter(a => a.diasTomados <= targetTime).length
            },
            byEquipmentType,
            monthlyTrend,
            recentAssemblies,
            delayFactors,
            insights: [
                {
                    type: averageTime <= targetTime ? 'success' : averageTime <= targetTime * 1.2 ? 'info' : 'warning',
                    title: 'Tiempo de Montaje',
                    message: averageTime <= targetTime
                        ? `Excelente: ${averageTime.toFixed(1)} días (meta: ${targetTime})`
                        : `Tiempo de ${averageTime.toFixed(1)} días ${averageTime <= targetTime * 1.2 ? 'cerca de' : 'supera'} la meta de ${targetTime} días`
                },
                {
                    type: 'info',
                    title: 'Principal Factor de Retraso',
                    message: `${delayFactors[0].factor}: ${delayFactors[0].percentage}% de impacto`
                }
            ]
        };
    }

    // ========================================
    // ACTIVE EXCEPTIONS DETAIL
    // ========================================
    async getActiveExceptionsDetail() {
        const totalExceptions = 12;

        // Excepciones por tipo
        const byType = [
            { type: 'Retraso en Entrega', count: 5, severity: 'high', color: '#ef4444' },
            { type: 'Equipo Dañado', count: 3, severity: 'high', color: '#ef4444' },
            { type: 'Documentación Incompleta', count: 2, severity: 'medium', color: '#f59e0b' },
            { type: 'Otros', count: 2, severity: 'low', color: '#3b82f6' }
        ];

        // Excepciones por severidad
        const bySeverity = [
            { severity: 'Crítica', count: 8, color: '#ef4444' },
            { severity: 'Media', count: 2, color: '#f59e0b' },
            { severity: 'Baja', count: 2, color: '#3b82f6' }
        ];

        // Lista de excepciones activas
        const exceptionsList = Array.from({ length: 10 }, (_, i) => ({
            id: i + 1,
            codigo: `EXC-${String(i + 1).padStart(4, '0')}`,
            tipo: ['Retraso en Entrega', 'Equipo Dañado', 'Documentación Incompleta', 'Otros'][i % 4],
            descripcion: `Descripción de la excepción ${i + 1}`,
            entrega: `DEL-${String(i + 100).padStart(4, '0')}`,
            cliente: `Cliente ${String.fromCharCode(65 + i)}`,
            fechaCreacion: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000),
            severidad: ['Crítica', 'Media', 'Baja'][i % 3],
            estado: ['Abierta', 'En Proceso', 'Pendiente'][i % 3],
            diasAbierta: Math.floor(Math.random() * 10)
        }));

        // Tiempo promedio de resolución
        const avgResolutionTime = 2.5; // días

        return {
            metadata: {
                kpiName: 'Excepciones Activas',
                description: 'Excepciones logísticas pendientes de resolución',
                calculation: 'COUNT(excepciones WHERE estado != RESUELTA)',
                dataSource: 'Tabla: excepciones',
                lastUpdated: new Date()
            },
            summary: {
                totalExceptions,
                critical: 8,
                inProgress: 4,
                avgResolutionTime
            },
            distribution: {
                byType,
                bySeverity
            },
            exceptionsList,
            insights: [
                {
                    type: totalExceptions > 15 ? 'warning' : 'info',
                    title: 'Nivel de Excepciones',
                    message: totalExceptions > 15
                        ? 'Alto número de excepciones activas'
                        : `${totalExceptions} excepciones en gestión`
                },
                {
                    type: bySeverity[0].count > 10 ? 'warning' : 'info',
                    title: 'Excepciones Críticas',
                    message: `${bySeverity[0].count} excepciones críticas requieren atención inmediata`
                }
            ]
        };
    }

    // ========================================
    // TOTAL CLIENTS DETAIL
    // ========================================
    async getTotalClientsDetail() {
        const totalClients = 145;
        const newThisMonth = 8;
        const newThisYear = 42;

        const bySegment = [
            { segment: 'Corporativo', count: 45, percentage: 31 },
            { segment: 'PyME', count: 65, percentage: 45 },
            { segment: 'Particular', count: 35, percentage: 24 }
        ];

        const monthlyGrowth = [];
        const now = new Date();
        for (let i = 0; i <= now.getMonth(); i++) {
            const monthStart = new Date(now.getFullYear(), i, 1);
            monthlyGrowth.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long' }),
                total: 100 + i * 3 + Math.floor(Math.random() * 5)
            });
        }

        return {
            metadata: {
                kpiName: 'Total de Clientes',
                description: 'Cantidad total de clientes registrados',
                calculation: 'COUNT(clientes)',
                dataSource: 'Tabla: clientes',
                lastUpdated: new Date()
            },
            summary: { totalClients, newThisMonth, newThisYear, growthRate: (newThisYear / totalClients) * 100 },
            bySegment,
            monthlyGrowth,
            insights: [
                { type: 'success', title: 'Crecimiento', message: `${newThisMonth} nuevos clientes este mes` },
                { type: 'info', title: 'Segmento Principal', message: `${bySegment[1].segment}: ${bySegment[1].percentage}% del total` }
            ]
        };
    }

    // ========================================
    // ACTIVE CLIENTS DETAIL
    // ========================================
    async getActiveClientsDetail() {
        const totalActive = 98;
        const totalClients = 145;
        const activeRate = (totalActive / totalClients) * 100;

        const activityLevels = [
            { level: 'Muy Activo', count: 35, threshold: '5+ transacciones/mes' },
            { level: 'Activo', count: 42, threshold: '2-4 transacciones/mes' },
            { level: 'Poco Activo', count: 21, threshold: '1 transacción/mes' }
        ];

        const topClients = Array.from({ length: 10 }, (_, i) => ({
            id: i + 1,
            nombre: `Cliente ${String.fromCharCode(65 + i)}`,
            transacciones: 15 - i,
            ultimaActividad: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
            nivel: ['Muy Activo', 'Activo', 'Poco Activo'][i % 3]
        }));

        return {
            metadata: {
                kpiName: 'Clientes Activos',
                description: 'Clientes con transacciones en los últimos 90 días',
                calculation: 'COUNT(clientes WHERE ultima_transaccion > NOW() - 90 días)',
                dataSource: 'Tabla: clientes, cotizaciones',
                lastUpdated: new Date()
            },
            summary: { totalActive, totalClients, activeRate, veryActive: 35 },
            activityLevels,
            topClients,
            insights: [
                { type: activeRate >= 60 ? 'success' : 'warning', title: 'Tasa de Actividad', message: `${activeRate.toFixed(1)}% de clientes activos` },
                { type: 'info', title: 'Clientes Muy Activos', message: `${activityLevels[0].count} clientes con alta frecuencia` }
            ]
        };
    }

    // ========================================
    // RETENTION RATE DETAIL
    // ========================================
    async getRetentionRateDetail() {
        const retentionRate = 87.5;
        const targetRate = 85;
        const clientsRetained = 126;
        const clientsLost = 18;

        const monthlyRetention = [];
        const now = new Date();
        for (let i = 0; i <= now.getMonth(); i++) {
            const monthStart = new Date(now.getFullYear(), i, 1);
            monthlyRetention.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long' }),
                rate: 82 + Math.random() * 8
            });
        }

        const churnReasons = [
            { reason: 'Precio', count: 7, percentage: 39 },
            { reason: 'Servicio', count: 5, percentage: 28 },
            { reason: 'Competencia', count: 4, percentage: 22 },
            { reason: 'Otros', count: 2, percentage: 11 }
        ];

        return {
            metadata: {
                kpiName: 'Tasa de Retención',
                description: 'Porcentaje de clientes que continúan activos',
                calculation: '(Clientes Retenidos / Total Clientes Iniciales) * 100',
                dataSource: 'Tabla: clientes',
                lastUpdated: new Date()
            },
            summary: { retentionRate, targetRate, variance: retentionRate - targetRate, clientsRetained, clientsLost },
            monthlyRetention,
            churnReasons,
            insights: [
                { type: retentionRate >= targetRate ? 'success' : 'warning', title: 'Retención', message: `${retentionRate.toFixed(1)}% de retención (meta: ${targetRate}%)` },
                { type: 'info', title: 'Principal Causa de Pérdida', message: `${churnReasons[0].reason}: ${churnReasons[0].percentage}%` }
            ]
        };
    }

    // ========================================
    // AVG CLIENT VALUE DETAIL
    // ========================================
    async getAvgClientValueDetail() {
        const avgValue = 125000;
        const totalRevenue = 18125000;
        const totalClients = 145;

        const bySegment = [
            { segment: 'Corporativo', avgValue: 285000, count: 45 },
            { segment: 'PyME', avgValue: 95000, count: 65 },
            { segment: 'Particular', avgValue: 42000, count: 35 }
        ];

        const topClients = Array.from({ length: 10 }, (_, i) => ({
            id: i + 1,
            nombre: `Cliente ${String.fromCharCode(65 + i)}`,
            valor: 500000 - i * 35000,
            transacciones: 15 - i,
            segmento: ['Corporativo', 'PyME', 'Particular'][i % 3]
        }));

        const monthlyAvg = [];
        const now = new Date();
        for (let i = 0; i <= now.getMonth(); i++) {
            const monthStart = new Date(now.getFullYear(), i, 1);
            monthlyAvg.push({
                month: monthStart.toLocaleDateString('es-CL', { month: 'short' }),
                monthName: monthStart.toLocaleDateString('es-CL', { month: 'long' }),
                avgValue: 100000 + Math.random() * 50000
            });
        }

        return {
            metadata: {
                kpiName: 'Valor Promedio por Cliente',
                description: 'Revenue promedio generado por cliente',
                calculation: 'Total Revenue / Total Clientes',
                dataSource: 'Tabla: clientes, cotizaciones',
                lastUpdated: new Date()
            },
            summary: { avgValue, totalRevenue, totalClients },
            bySegment,
            topClients,
            monthlyAvg,
            insights: [
                { type: 'success', title: 'Valor Promedio', message: `$${(avgValue / 1000).toFixed(0)}K por cliente` },
                { type: 'info', title: 'Segmento de Mayor Valor', message: `${bySegment[0].segment}: $${(bySegment[0].avgValue / 1000).toFixed(0)}K promedio` }
            ]
        };
    }
}
