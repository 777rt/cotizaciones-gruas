import { Injectable } from '@nestjs/common';
import { ObservabilityLogger, LogCategory } from '../observability/observability-logger';
import { LoggingModule } from '../observability/dynamic-logging.service';

/**
 * Fases del Funnel de Ventas B2B
 * 
 * Basado en el proceso estándar de ventas B2B:
 * Prospección → Conexión → Oportunidad → Propuesta → Cierre → Fidelización
 */
export enum QuotationFunnelStage {
    // 1. Prospección: Cliente potencial identificado
    PROSPECTING = 'prospecting',

    // 2. Conexión: Primer contacto establecido
    CONNECTION = 'connection',

    // 3. Oportunidad: Necesidad identificada, cotización solicitada
    OPPORTUNITY = 'opportunity',

    // 4. Propuesta Presentada: Cotización enviada al cliente
    PROPOSAL_PRESENTED = 'proposal_presented',

    // 5. Negociación: Cliente está negociando términos
    NEGOTIATION = 'negotiation',

    // 6. Cierre: Cotización aceptada/rechazada
    CLOSED_WON = 'closed_won',
    CLOSED_LOST = 'closed_lost',

    // 7. Fidelización: Cliente recurrente
    RETENTION = 'retention',

    // Estados adicionales
    ABANDONED = 'abandoned',
    EXPIRED = 'expired',
}

/**
 * Eventos de conversión del funnel
 */
export enum FunnelConversionEvent {
    // Transiciones entre etapas
    PROSPECTING_TO_CONNECTION = 'PROSPECTING_TO_CONNECTION',
    CONNECTION_TO_OPPORTUNITY = 'CONNECTION_TO_OPPORTUNITY',
    OPPORTUNITY_TO_PROPOSAL = 'OPPORTUNITY_TO_PROPOSAL',
    PROPOSAL_TO_NEGOTIATION = 'PROPOSAL_TO_NEGOTIATION',
    NEGOTIATION_TO_CLOSED_WON = 'NEGOTIATION_TO_CLOSED_WON',
    NEGOTIATION_TO_CLOSED_LOST = 'NEGOTIATION_TO_CLOSED_LOST',
    CLOSED_WON_TO_RETENTION = 'CLOSED_WON_TO_RETENTION',

    // Eventos de abandono
    ABANDONED_AT_CONNECTION = 'ABANDONED_AT_CONNECTION',
    ABANDONED_AT_OPPORTUNITY = 'ABANDONED_AT_OPPORTUNITY',
    ABANDONED_AT_PROPOSAL = 'ABANDONED_AT_PROPOSAL',
    ABANDONED_AT_NEGOTIATION = 'ABANDONED_AT_NEGOTIATION',

    // Eventos de expiración
    EXPIRED_AT_PROPOSAL = 'EXPIRED_AT_PROPOSAL',
    EXPIRED_AT_NEGOTIATION = 'EXPIRED_AT_NEGOTIATION',
}

/**
 * Razones de abandono
 */
export enum AbandonmentReason {
    // Razones técnicas
    HIGH_LATENCY = 'high_latency',                    // Latencia alta en cálculo
    CALCULATION_ERROR = 'calculation_error',          // Error en cálculo de precio
    SYSTEM_ERROR = 'system_error',                    // Error del sistema
    TIMEOUT = 'timeout',                              // Timeout en operación

    // Razones de usabilidad
    POOR_UX = 'poor_ux',                              // Mala experiencia de usuario
    COMPLEX_PROCESS = 'complex_process',              // Proceso muy complejo
    MISSING_INFORMATION = 'missing_information',      // Información faltante

    // Razones de negocio
    PRICE_TOO_HIGH = 'price_too_high',                // Precio muy alto
    COMPETITOR_OFFER = 'competitor_offer',            // Oferta de competidor
    NO_BUDGET = 'no_budget',                          // Sin presupuesto
    PROJECT_CANCELLED = 'project_cancelled',          // Proyecto cancelado
    NO_RESPONSE = 'no_response',                      // Cliente no responde

    // Otras
    UNKNOWN = 'unknown',
}

/**
 * Componentes de costo desagregados
 * 
 * Permite análisis financiero detallado y modelos predictivos
 */
export interface CostBreakdown {
    // Costos base
    baseCost: number;                                 // Costo base del equipo

    // Costos de equipo
    equipmentRentalCost: number;                      // Costo de arriendo de equipo
    equipmentDepreciation: number;                    // Depreciación del equipo
    equipmentMaintenance: number;                     // Mantenimiento del equipo
    equipmentInsurance: number;                       // Seguro del equipo

    // Costos de operador
    operatorSalary: number;                           // Salario del operador
    operatorBenefits: number;                         // Beneficios del operador
    operatorTraining: number;                         // Capacitación del operador

    // Costos logísticos
    transportationCost: number;                       // Costo de transporte
    ltlFreightCost: number;                           // Tarifa de flete LTL
    fuelCost: number;                                 // Costo de combustible
    tollsCost: number;                                // Costo de peajes

    // Costos de proyecto
    siteSetupCost: number;                            // Costo de instalación en sitio
    dismantlingCost: number;                          // Costo de desmontaje
    permitsCost: number;                              // Costo de permisos

    // Ajustes y descuentos
    locationAdjustment: number;                       // Ajuste por ubicación geográfica
    seasonalAdjustment: number;                       // Ajuste estacional
    volumeDiscount: number;                           // Descuento por volumen
    clientDiscount: number;                           // Descuento por cliente
    promotionalDiscount: number;                      // Descuento promocional

    // Impuestos y márgenes
    taxes: number;                                    // Impuestos (IVA, etc.)
    profitMargin: number;                             // Margen de ganancia
    contingency: number;                              // Contingencia

    // Total
    subtotal: number;                                 // Subtotal antes de impuestos
    total: number;                                    // Total final

    // Metadata
    currency: string;                                 // Moneda
    calculatedAt: Date;                               // Fecha de cálculo
    tariffVersionId: number;                          // Versión de tarifa usada
}

/**
 * Métricas del funnel
 */
export interface FunnelMetrics {
    stage: QuotationFunnelStage;
    count: number;
    conversionRate: number;                           // Tasa de conversión a siguiente etapa
    abandonmentRate: number;                          // Tasa de abandono en esta etapa
    avgTimeInStage: number;                           // Tiempo promedio en esta etapa (horas)
    avgQuoteValue: number;                            // Valor promedio de cotización
}

/**
 * Evento de transición del funnel
 */
export interface FunnelTransitionEvent {
    quoteId: number;
    quoteNumber: string;
    fromStage: QuotationFunnelStage;
    toStage: QuotationFunnelStage;
    transitionEvent: FunnelConversionEvent;
    timestamp: Date;
    timeInPreviousStage: number;                      // Tiempo en etapa anterior (horas)

    // Contexto de negocio
    clientRut: string;
    clientSegment: string;
    quoteValue: number;
    currency: string;

    // Métricas de rendimiento
    calculationLatency?: number;                      // Latencia de cálculo (si aplica)
    systemErrors?: number;                            // Errores del sistema en esta etapa

    // Razón de abandono (si aplica)
    abandonmentReason?: AbandonmentReason;
    abandonmentDetails?: string;
}

/**
 * Logger especializado para el Funnel de Ventas B2B
 * 
 * Permite monitorear el rendimiento comercial del cotizador,
 * identificar cuellos de botella y correlacionar abandono con problemas técnicos.
 */
@Injectable()
export class QuotationFunnelLogger {
    private readonly logger: ObservabilityLogger;

    constructor() {
        this.logger = new ObservabilityLogger(
            'quotation-funnel',
            LoggingModule.QUOTATION_SERVICE
        );
    }

    /**
     * Log de transición entre etapas del funnel
     */
    logFunnelTransition(event: FunnelTransitionEvent): void {
        const isConversion = !event.toStage.includes('abandoned') && !event.toStage.includes('lost');
        const isAbandonment = event.toStage === QuotationFunnelStage.ABANDONED;
        const isLost = event.toStage === QuotationFunnelStage.CLOSED_LOST;

        this.logger.info(
            `Transición de funnel: ${event.fromStage} → ${event.toStage} (Cotización #${event.quoteId})`,
            LogCategory.COTIZACION,
            {
                eventType: event.transitionEvent,
                quoteId: event.quoteId,
                quoteNumber: event.quoteNumber,
                funnel: {
                    fromStage: event.fromStage,
                    toStage: event.toStage,
                    isConversion,
                    isAbandonment,
                    isLost,
                    timeInPreviousStage: event.timeInPreviousStage,
                },
                business: {
                    clientRut: event.clientRut,
                    clientSegment: event.clientSegment,
                    quoteValue: event.quoteValue,
                    currency: event.currency,
                },
                performance: {
                    calculationLatency: event.calculationLatency,
                    systemErrors: event.systemErrors,
                },
                abandonment: event.abandonmentReason ? {
                    reason: event.abandonmentReason,
                    details: event.abandonmentDetails,
                } : undefined,
            }
        );
    }

    /**
     * Log de abandono con análisis de causa
     */
    logAbandonment(
        quoteId: number,
        quoteNumber: string,
        stage: QuotationFunnelStage,
        reason: AbandonmentReason,
        details: {
            clientRut: string;
            quoteValue: number;
            timeInStage: number;
            calculationLatency?: number;
            systemErrors?: number;
            errorMessages?: string[];
        }
    ): void {
        const isTechnicalReason = [
            AbandonmentReason.HIGH_LATENCY,
            AbandonmentReason.CALCULATION_ERROR,
            AbandonmentReason.SYSTEM_ERROR,
            AbandonmentReason.TIMEOUT,
        ].includes(reason);

        this.logger.warning(
            `Abandono en etapa ${stage}: ${reason} (Cotización #${quoteId})`,
            LogCategory.COTIZACION,
            {
                eventType: `ABANDONED_AT_${stage.toUpperCase()}`,
                quoteId,
                quoteNumber,
                funnel: {
                    stage,
                    abandonmentReason: reason,
                    isTechnicalReason,
                    timeInStage: details.timeInStage,
                },
                business: {
                    clientRut: details.clientRut,
                    quoteValue: details.quoteValue,
                    potentialRevenueLost: details.quoteValue,
                },
                performance: {
                    calculationLatency: details.calculationLatency,
                    systemErrors: details.systemErrors,
                    errorMessages: details.errorMessages,
                },
                analysis: {
                    requiresTechnicalFix: isTechnicalReason,
                    requiresBusinessAction: !isTechnicalReason,
                    recommendation: this.getAbandonmentRecommendation(reason),
                },
            }
        );
    }

    /**
     * Log de componentes de costo desagregados
     * 
     * CRÍTICO: Permite análisis financiero y modelos predictivos
     */
    logCostBreakdown(
        quoteId: number,
        quoteNumber: string,
        breakdown: CostBreakdown
    ): void {
        this.logger.info(
            `Componentes de costo para cotización #${quoteId}`,
            LogCategory.COTIZACION,
            {
                eventType: 'COST_BREAKDOWN_CALCULATED',
                quoteId,
                quoteNumber,
                costBreakdown: {
                    // Costos base
                    baseCost: breakdown.baseCost,

                    // Costos de equipo (agrupados)
                    equipmentCosts: {
                        rental: breakdown.equipmentRentalCost,
                        depreciation: breakdown.equipmentDepreciation,
                        maintenance: breakdown.equipmentMaintenance,
                        insurance: breakdown.equipmentInsurance,
                        total: breakdown.equipmentRentalCost +
                            breakdown.equipmentDepreciation +
                            breakdown.equipmentMaintenance +
                            breakdown.equipmentInsurance,
                    },

                    // Costos de operador (agrupados)
                    operatorCosts: {
                        salary: breakdown.operatorSalary,
                        benefits: breakdown.operatorBenefits,
                        training: breakdown.operatorTraining,
                        total: breakdown.operatorSalary +
                            breakdown.operatorBenefits +
                            breakdown.operatorTraining,
                    },

                    // Costos logísticos (agrupados)
                    logisticsCosts: {
                        transportation: breakdown.transportationCost,
                        ltlFreight: breakdown.ltlFreightCost,
                        fuel: breakdown.fuelCost,
                        tolls: breakdown.tollsCost,
                        total: breakdown.transportationCost +
                            breakdown.ltlFreightCost +
                            breakdown.fuelCost +
                            breakdown.tollsCost,
                    },

                    // Costos de proyecto (agrupados)
                    projectCosts: {
                        siteSetup: breakdown.siteSetupCost,
                        dismantling: breakdown.dismantlingCost,
                        permits: breakdown.permitsCost,
                        total: breakdown.siteSetupCost +
                            breakdown.dismantlingCost +
                            breakdown.permitsCost,
                    },

                    // Ajustes y descuentos (agrupados)
                    adjustments: {
                        location: breakdown.locationAdjustment,
                        seasonal: breakdown.seasonalAdjustment,
                        volumeDiscount: breakdown.volumeDiscount,
                        clientDiscount: breakdown.clientDiscount,
                        promotional: breakdown.promotionalDiscount,
                        total: breakdown.locationAdjustment +
                            breakdown.seasonalAdjustment -
                            breakdown.volumeDiscount -
                            breakdown.clientDiscount -
                            breakdown.promotionalDiscount,
                    },

                    // Impuestos y márgenes
                    taxesAndMargins: {
                        taxes: breakdown.taxes,
                        profitMargin: breakdown.profitMargin,
                        contingency: breakdown.contingency,
                        total: breakdown.taxes +
                            breakdown.profitMargin +
                            breakdown.contingency,
                    },

                    // Totales
                    subtotal: breakdown.subtotal,
                    total: breakdown.total,
                    currency: breakdown.currency,
                },
                metadata: {
                    calculatedAt: breakdown.calculatedAt,
                    tariffVersionId: breakdown.tariffVersionId,
                },
                analytics: {
                    // Porcentajes para análisis
                    equipmentCostPercentage: (breakdown.equipmentRentalCost + breakdown.equipmentDepreciation + breakdown.equipmentMaintenance + breakdown.equipmentInsurance) / breakdown.total * 100,
                    operatorCostPercentage: (breakdown.operatorSalary + breakdown.operatorBenefits + breakdown.operatorTraining) / breakdown.total * 100,
                    logisticsCostPercentage: (breakdown.transportationCost + breakdown.ltlFreightCost + breakdown.fuelCost + breakdown.tollsCost) / breakdown.total * 100,
                    profitMarginPercentage: breakdown.profitMargin / breakdown.total * 100,
                },
            }
        );
    }

    /**
     * Log de métricas del funnel
     */
    logFunnelMetrics(metrics: FunnelMetrics[]): void {
        const totalQuotes = metrics.reduce((sum, m) => sum + m.count, 0);
        const avgConversionRate = metrics.reduce((sum, m) => sum + m.conversionRate, 0) / metrics.length;
        const avgAbandonmentRate = metrics.reduce((sum, m) => sum + m.abandonmentRate, 0) / metrics.length;

        this.logger.info(
            'Métricas del funnel de cotizaciones',
            LogCategory.COTIZACION,
            {
                eventType: 'FUNNEL_METRICS_CALCULATED',
                funnel: {
                    stages: metrics.map(m => ({
                        stage: m.stage,
                        count: m.count,
                        conversionRate: m.conversionRate,
                        abandonmentRate: m.abandonmentRate,
                        avgTimeInStage: m.avgTimeInStage,
                        avgQuoteValue: m.avgQuoteValue,
                    })),
                    summary: {
                        totalQuotes,
                        avgConversionRate,
                        avgAbandonmentRate,
                        healthScore: this.calculateFunnelHealthScore(metrics),
                    },
                },
            }
        );
    }

    /**
     * Log de correlación entre abandono y problemas técnicos
     */
    logAbandonmentCorrelation(
        period: string,
        correlations: {
            highLatencyAbandonments: number;
            errorRelatedAbandonments: number;
            totalAbandonments: number;
            avgLatencyAtAbandonment: number;
            avgLatencyNormal: number;
        }
    ): void {
        const technicalAbandonmentRate =
            (correlations.highLatencyAbandonments + correlations.errorRelatedAbandonments) /
            correlations.totalAbandonments * 100;

        this.logger.warning(
            `Correlación de abandono con problemas técnicos (${period})`,
            LogCategory.PERFORMANCE,
            {
                eventType: 'ABANDONMENT_CORRELATION_ANALYSIS',
                period,
                correlation: {
                    highLatencyAbandonments: correlations.highLatencyAbandonments,
                    errorRelatedAbandonments: correlations.errorRelatedAbandonments,
                    totalAbandonments: correlations.totalAbandonments,
                    technicalAbandonmentRate,
                },
                latency: {
                    avgAtAbandonment: correlations.avgLatencyAtAbandonment,
                    avgNormal: correlations.avgLatencyNormal,
                    difference: correlations.avgLatencyAtAbandonment - correlations.avgLatencyNormal,
                    percentageIncrease: ((correlations.avgLatencyAtAbandonment - correlations.avgLatencyNormal) / correlations.avgLatencyNormal) * 100,
                },
                analysis: {
                    isTechnicalIssue: technicalAbandonmentRate > 30,
                    recommendation: technicalAbandonmentRate > 30
                        ? 'CRÍTICO: Optimizar rendimiento del sistema - alta correlación entre latencia y abandono'
                        : 'Monitorear tendencias - abandono principalmente por razones de negocio',
                },
            }
        );
    }

    /**
     * Obtiene recomendación según razón de abandono
     */
    private getAbandonmentRecommendation(reason: AbandonmentReason): string {
        const recommendations: Record<AbandonmentReason, string> = {
            [AbandonmentReason.HIGH_LATENCY]: 'Optimizar rendimiento del motor de cálculo',
            [AbandonmentReason.CALCULATION_ERROR]: 'Revisar y corregir errores en motor de precios',
            [AbandonmentReason.SYSTEM_ERROR]: 'Investigar y resolver errores del sistema',
            [AbandonmentReason.TIMEOUT]: 'Aumentar timeouts o optimizar operaciones lentas',
            [AbandonmentReason.POOR_UX]: 'Mejorar experiencia de usuario en interfaz',
            [AbandonmentReason.COMPLEX_PROCESS]: 'Simplificar proceso de cotización',
            [AbandonmentReason.MISSING_INFORMATION]: 'Mejorar validaciones y mensajes de ayuda',
            [AbandonmentReason.PRICE_TOO_HIGH]: 'Revisar estrategia de precios',
            [AbandonmentReason.COMPETITOR_OFFER]: 'Análisis competitivo de precios',
            [AbandonmentReason.NO_BUDGET]: 'Ofrecer opciones de financiamiento',
            [AbandonmentReason.PROJECT_CANCELLED]: 'Seguimiento para futuros proyectos',
            [AbandonmentReason.NO_RESPONSE]: 'Mejorar estrategia de seguimiento',
            [AbandonmentReason.UNKNOWN]: 'Implementar encuestas de abandono',
        };

        return recommendations[reason] || 'Investigar causa raíz';
    }

    /**
     * Calcula score de salud del funnel
     */
    private calculateFunnelHealthScore(metrics: FunnelMetrics[]): number {
        const avgConversionRate = metrics.reduce((sum, m) => sum + m.conversionRate, 0) / metrics.length;
        const avgAbandonmentRate = metrics.reduce((sum, m) => sum + m.abandonmentRate, 0) / metrics.length;

        // Score de 0-100
        const conversionScore = avgConversionRate;
        const abandonmentPenalty = avgAbandonmentRate;

        return Math.max(0, Math.min(100, conversionScore - abandonmentPenalty));
    }
}

/**
 * Instancia singleton global
 */
export const quotationFunnelLogger = new QuotationFunnelLogger();
