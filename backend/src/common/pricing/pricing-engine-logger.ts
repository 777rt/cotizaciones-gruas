import { Injectable } from '@nestjs/common';
import { ObservabilityLogger, LogCategory } from '../observability/observability-logger';
import { LoggingModule } from '../observability/dynamic-logging.service';
import { createHash } from 'crypto';

/**
 * Tipos de eventos del Pricing Engine
 */
export enum PricingEventType {
    // Inicio y fin de cálculo
    PRICING_CALC_START = 'PRICING_CALC_START',
    PRICING_CALC_SUCCESS = 'PRICING_CALC_SUCCESS',
    PRICING_CALC_FAILURE = 'PRICING_CALC_FAILURE',

    // Evaluación de reglas
    RULE_EVALUATION_START = 'RULE_EVALUATION_START',
    RULE_EVALUATION_SUCCESS = 'RULE_EVALUATION_SUCCESS',
    RULE_EVALUATION_FAILURE = 'RULE_EVALUATION_FAILURE',

    // Condiciones de reglas
    RULE_CONDITION_MET = 'RULE_CONDITION_MET',
    RULE_CONDITION_NOT_MET = 'RULE_CONDITION_NOT_MET',

    // Excepciones
    RULE_ENGINE_EXCEPTION = 'RULE_ENGINE_EXCEPTION',
    XML_EXCEPTION = 'XML_EXCEPTION',
    VALIDATION_EXCEPTION = 'VALIDATION_EXCEPTION',
}

/**
 * Parámetros de entrada del motor de precios (Facts)
 */
export interface PricingFacts {
    // Datos de la grúa
    equipmentType: string;           // Tipo de grúa (torre, móvil, etc.)
    equipmentCapacity: number;       // Capacidad en toneladas
    equipmentAge: number;            // Antigüedad en años
    equipmentCondition: string;      // Estado (excelente, bueno, regular)

    // Datos del contrato
    contractDuration: number;        // Duración en meses
    contractType: string;            // Tipo (arriendo, venta, servicio)
    startDate: Date;                 // Fecha de inicio
    endDate: Date;                   // Fecha de fin

    // Datos del proyecto
    projectLocation: string;         // Ubicación geográfica
    projectType: string;             // Tipo de proyecto
    projectComplexity: string;       // Complejidad (baja, media, alta)

    // Datos del cliente
    clientSegment: string;           // Segmento (corporativo, pyme, etc.)
    clientCreditRating: string;      // Rating de crédito
    clientHistoricalValue: number;   // Valor histórico de contratos

    // Datos operacionales
    requiresOperator: boolean;       // Requiere operador
    operatorExperience: string;      // Experiencia del operador
    requiresMaintenance: boolean;    // Requiere mantenimiento
    maintenanceLevel: string;        // Nivel de mantenimiento

    // Datos de costos base
    baseCost: number;                // Costo base
    currency: string;                // Moneda

    // Metadata
    tariffVersionId: number;         // Versión de tarifa aplicada
    calculationDate: Date;           // Fecha de cálculo
}

/**
 * Resultado de evaluación de una condición
 */
export interface ConditionResult {
    conditionName: string;           // Nombre de la condición
    expression: string;              // Expresión evaluada
    expectedValue: any;              // Valor esperado
    actualValue: any;                // Valor actual
    met: boolean;                    // Si se cumplió la condición
    evaluationTime: number;          // Tiempo de evaluación en ms
}

/**
 * Resultado de evaluación de una regla
 */
export interface RuleResult {
    ruleName: string;                // Nombre de la regla
    ruleId: string;                  // ID único de la regla
    ruleVersion: string;             // Versión de la regla
    priority: number;                // Prioridad de la regla
    conditions: ConditionResult[];   // Resultados de condiciones
    allConditionsMet: boolean;       // Si todas las condiciones se cumplieron
    action: string;                  // Acción ejecutada
    result: any;                     // Resultado de la regla
    executionTime: number;           // Tiempo de ejecución en ms
    onSuccess?: string;              // Evento en caso de éxito
    onFailure?: string;              // Evento en caso de fallo
}

/**
 * Resultado completo del cálculo de precios
 */
export interface PricingCalculationResult {
    quoteId: number;                 // ID de la cotización
    success: boolean;                // Si el cálculo fue exitoso
    finalPrice: number;              // Precio final calculado
    currency: string;                // Moneda
    breakdown: {                     // Desglose del precio
        baseCost: number;
        equipmentCost: number;
        operatorCost: number;
        maintenanceCost: number;
        locationAdjustment: number;
        clientDiscount: number;
        taxes: number;
        total: number;
    };
    rulesApplied: string[];          // Nombres de reglas aplicadas
    rulesEvaluated: number;          // Total de reglas evaluadas
    calculationLatency: number;      // Latencia total en ms
    factsHash: string;               // Hash de los parámetros de entrada
    error?: {                        // Error si falló
        type: string;
        message: string;
        ruleName?: string;
        stack?: string;
    };
}

/**
 * Logger especializado para el Motor de Precios (Pricing Engine)
 * 
 * Proporciona trazabilidad completa para reconstrucción forense de decisiones financieras.
 * Permite distinguir entre errores de código y errores de lógica de negocio.
 */
@Injectable()
export class PricingEngineLogger {
    private readonly logger: ObservabilityLogger;

    constructor() {
        this.logger = new ObservabilityLogger(
            'pricing-engine',
            LoggingModule.PRICING_ENGINE
        );
    }

    /**
     * Calcula hash de los parámetros de entrada para verificación de consistencia
     */
    private calculateFactsHash(facts: PricingFacts): string {
        const factString = JSON.stringify(facts, Object.keys(facts).sort());
        return createHash('sha256').update(factString).digest('hex').substring(0, 16);
    }

    /**
     * Log de inicio de cálculo de precio
     */
    logCalculationStart(quoteId: number, facts: PricingFacts): void {
        const factsHash = this.calculateFactsHash(facts);

        this.logger.info(
            `Inicio de cálculo de precio para cotización #${quoteId}`,
            LogCategory.COTIZACION,
            {
                eventType: PricingEventType.PRICING_CALC_START,
                quoteId,
                facts,
                factsHash,
                equipmentType: facts.equipmentType,
                equipmentCapacity: facts.equipmentCapacity,
                contractDuration: facts.contractDuration,
                projectLocation: facts.projectLocation,
                clientSegment: facts.clientSegment,
                tariffVersionId: facts.tariffVersionId,
            }
        );
    }

    /**
     * Log de éxito en cálculo de precio
     */
    logCalculationSuccess(result: PricingCalculationResult): void {
        this.logger.info(
            `Cálculo de precio exitoso para cotización #${result.quoteId}: ${result.finalPrice} ${result.currency}`,
            LogCategory.COTIZACION,
            {
                eventType: PricingEventType.PRICING_CALC_SUCCESS,
                quoteId: result.quoteId,
                finalPrice: result.finalPrice,
                currency: result.currency,
                breakdown: result.breakdown,
                rulesApplied: result.rulesApplied,
                rulesEvaluated: result.rulesEvaluated,
                calculationLatency: result.calculationLatency,
                factsHash: result.factsHash,
                performance: {
                    calculation_latency_ms: result.calculationLatency,
                    rules_evaluated: result.rulesEvaluated,
                    rules_applied: result.rulesApplied.length,
                },
            }
        );
    }

    /**
     * Log de fallo en cálculo de precio
     * 
     * CRÍTICO: Distingue entre errores de código y errores de lógica de negocio
     */
    logCalculationFailure(
        quoteId: number,
        facts: PricingFacts,
        error: any,
        rulesEvaluated: number,
        calculationLatency: number
    ): void {
        const factsHash = this.calculateFactsHash(facts);
        const isBusinessLogicError = error.type === 'BUSINESS_LOGIC_ERROR';
        const isCodeException = error.type === 'RULE_ENGINE_EXCEPTION' || error.type === 'XML_EXCEPTION';

        this.logger.error(
            `Fallo en cálculo de precio para cotización #${quoteId}: ${error.message}`,
            LogCategory.COTIZACION,
            error,
            {
                eventType: PricingEventType.PRICING_CALC_FAILURE,
                quoteId,
                factsHash,
                error: {
                    type: error.type,
                    message: error.message,
                    ruleName: error.ruleName,
                    isBusinessLogicError,
                    isCodeException,
                    requiresSoftwarePatch: isCodeException,
                    requiresBusinessRuleUpdate: isBusinessLogicError,
                },
                rulesEvaluated,
                calculationLatency,
                facts,
                debugging: {
                    recommendation: isCodeException
                        ? 'Requiere parche de software - revisar stack trace'
                        : 'Requiere actualización de regla de negocio - revisar condiciones no cumplidas',
                },
            }
        );
    }

    /**
     * Log de inicio de evaluación de regla
     */
    logRuleEvaluationStart(ruleName: string, ruleId: string, facts: PricingFacts): void {
        this.logger.debug(
            `Iniciando evaluación de regla: ${ruleName}`,
            LogCategory.COTIZACION,
            {
                eventType: PricingEventType.RULE_EVALUATION_START,
                ruleName,
                ruleId,
                factsHash: this.calculateFactsHash(facts),
            }
        );
    }

    /**
     * Log de éxito en evaluación de regla
     */
    logRuleEvaluationSuccess(result: RuleResult): void {
        this.logger.debug(
            `Regla evaluada exitosamente: ${result.ruleName}`,
            LogCategory.COTIZACION,
            {
                eventType: PricingEventType.RULE_EVALUATION_SUCCESS,
                ruleName: result.ruleName,
                ruleId: result.ruleId,
                ruleVersion: result.ruleVersion,
                priority: result.priority,
                action: result.action,
                result: result.result,
                executionTime: result.executionTime,
                onSuccess: result.onSuccess,
                conditions: result.conditions.map(c => ({
                    name: c.conditionName,
                    met: c.met,
                    expression: c.expression,
                })),
            }
        );
    }

    /**
     * Log de fallo en evaluación de regla
     * 
     * CRÍTICO: Detalla qué condiciones no se cumplieron y por qué
     */
    logRuleEvaluationFailure(result: RuleResult, facts: PricingFacts): void {
        const failedConditions = result.conditions.filter(c => !c.met);

        this.logger.warning(
            `Regla no aplicada: ${result.ruleName} - ${failedConditions.length} condiciones no cumplidas`,
            LogCategory.COTIZACION,
            {
                eventType: PricingEventType.RULE_EVALUATION_FAILURE,
                ruleName: result.ruleName,
                ruleId: result.ruleId,
                ruleVersion: result.ruleVersion,
                priority: result.priority,
                allConditionsMet: result.allConditionsMet,
                executionTime: result.executionTime,
                onFailure: result.onFailure,
                failedConditions: failedConditions.map(c => ({
                    conditionName: c.conditionName,
                    expression: c.expression,
                    expectedValue: c.expectedValue,
                    actualValue: c.actualValue,
                    reason: `Expected ${c.expectedValue}, got ${c.actualValue}`,
                })),
                factsHash: this.calculateFactsHash(facts),
                debugging: {
                    type: 'BUSINESS_LOGIC_ERROR',
                    recommendation: 'Revisar condiciones de la regla o actualizar datos de entrada (facts)',
                    affectedFacts: failedConditions.map(c => c.conditionName),
                },
            }
        );
    }

    /**
     * Log de condición cumplida
     */
    logConditionMet(condition: ConditionResult, ruleName: string): void {
        this.logger.debug(
            `Condición cumplida en regla ${ruleName}: ${condition.conditionName}`,
            LogCategory.COTIZACION,
            {
                eventType: PricingEventType.RULE_CONDITION_MET,
                ruleName,
                conditionName: condition.conditionName,
                expression: condition.expression,
                expectedValue: condition.expectedValue,
                actualValue: condition.actualValue,
                evaluationTime: condition.evaluationTime,
            }
        );
    }

    /**
     * Log de condición no cumplida
     */
    logConditionNotMet(condition: ConditionResult, ruleName: string): void {
        this.logger.debug(
            `Condición NO cumplida en regla ${ruleName}: ${condition.conditionName}`,
            LogCategory.COTIZACION,
            {
                eventType: PricingEventType.RULE_CONDITION_NOT_MET,
                ruleName,
                conditionName: condition.conditionName,
                expression: condition.expression,
                expectedValue: condition.expectedValue,
                actualValue: condition.actualValue,
                evaluationTime: condition.evaluationTime,
                reason: `Expected ${condition.expectedValue}, got ${condition.actualValue}`,
            }
        );
    }

    /**
     * Log de excepción del motor de reglas
     * 
     * CRÍTICO: Indica que se requiere un parche de software
     */
    logRuleEngineException(
        error: Error,
        ruleName: string,
        facts: PricingFacts
    ): void {
        this.logger.error(
            `Excepción en motor de reglas durante evaluación de ${ruleName}: ${error.message}`,
            LogCategory.COTIZACION,
            error,
            {
                eventType: PricingEventType.RULE_ENGINE_EXCEPTION,
                ruleName,
                errorType: 'RULE_ENGINE_EXCEPTION',
                errorMessage: error.message,
                errorStack: error.stack,
                factsHash: this.calculateFactsHash(facts),
                debugging: {
                    type: 'CODE_EXCEPTION',
                    severity: 'CRITICAL',
                    recommendation: 'REQUIERE PARCHE DE SOFTWARE - Revisar stack trace y corregir código',
                    requiresSoftwarePatch: true,
                    requiresBusinessRuleUpdate: false,
                },
            }
        );
    }

    /**
     * Log de excepción XML
     * 
     * CRÍTICO: Indica problema en definición de reglas
     */
    logXmlException(
        error: Error,
        ruleName: string,
        xmlContent?: string
    ): void {
        this.logger.error(
            `Excepción XML en regla ${ruleName}: ${error.message}`,
            LogCategory.COTIZACION,
            error,
            {
                eventType: PricingEventType.XML_EXCEPTION,
                ruleName,
                errorType: 'XML_EXCEPTION',
                errorMessage: error.message,
                errorStack: error.stack,
                xmlContent: xmlContent?.substring(0, 500), // Primeros 500 caracteres
                debugging: {
                    type: 'CODE_EXCEPTION',
                    severity: 'CRITICAL',
                    recommendation: 'REQUIERE PARCHE DE SOFTWARE - Revisar definición XML de la regla',
                    requiresSoftwarePatch: true,
                    requiresBusinessRuleUpdate: false,
                },
            }
        );
    }

    /**
     * Log de excepción de validación
     */
    logValidationException(
        error: Error,
        facts: PricingFacts,
        validationErrors: string[]
    ): void {
        this.logger.error(
            `Excepción de validación: ${error.message}`,
            LogCategory.COTIZACION,
            error,
            {
                eventType: PricingEventType.VALIDATION_EXCEPTION,
                errorType: 'VALIDATION_EXCEPTION',
                errorMessage: error.message,
                validationErrors,
                factsHash: this.calculateFactsHash(facts),
                debugging: {
                    type: 'BUSINESS_LOGIC_ERROR',
                    severity: 'HIGH',
                    recommendation: 'Revisar datos de entrada (facts) - algunos campos no cumplen validaciones',
                    requiresSoftwarePatch: false,
                    requiresBusinessRuleUpdate: false,
                },
            }
        );
    }

    /**
     * Log de métricas de rendimiento del motor
     */
    logPerformanceMetrics(
        quoteId: number,
        metrics: {
            totalLatency: number;
            rulesEvaluated: number;
            rulesApplied: number;
            avgRuleExecutionTime: number;
            slowestRule: { name: string; time: number };
            fastestRule: { name: string; time: number };
        }
    ): void {
        this.logger.info(
            `Métricas de rendimiento del motor de precios para cotización #${quoteId}`,
            LogCategory.PERFORMANCE,
            {
                quoteId,
                performance: {
                    calculation_latency_ms: metrics.totalLatency,
                    rules_evaluated: metrics.rulesEvaluated,
                    rules_applied: metrics.rulesApplied,
                    avg_rule_execution_time_ms: metrics.avgRuleExecutionTime,
                    slowest_rule: metrics.slowestRule,
                    fastest_rule: metrics.fastestRule,
                },
                sla: {
                    target_latency_ms: 500,
                    actual_latency_ms: metrics.totalLatency,
                    within_sla: metrics.totalLatency <= 500,
                },
            }
        );
    }
}

/**
 * Instancia singleton global
 */
export const pricingEngineLogger = new PricingEngineLogger();
