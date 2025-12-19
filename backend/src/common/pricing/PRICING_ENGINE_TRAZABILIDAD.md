# Trazabilidad del Motor de Precios (Pricing Engine)

## 🎯 Objetivo

Implementar **trazabilidad completa** del motor de reglas de cálculo de precios para permitir la reconstrucción forense de cualquier decisión financiera, distinguiendo entre errores de código y errores de lógica de negocio.

---

## 🏗️ **Arquitectura de Trazabilidad**

```
┌─────────────────────────────────────────────────────────┐
│           PRICING ENGINE - TRAZABILIDAD                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. CAPTURA DE PARÁMETROS (Facts)                      │
│  ┌──────────────────────────────────────────┐          │
│  │ • Datos de la grúa                       │          │
│  │ • Datos del contrato                     │          │
│  │ • Datos del proyecto                     │          │
│  │ • Datos del cliente                      │          │
│  │ • Datos operacionales                    │          │
│  │ • Hash SHA-256 para verificación         │          │
│  └──────────────────────────────────────────┘          │
│                    ↓                                    │
│  2. EVALUACIÓN DE REGLAS                               │
│  ┌──────────────────────────────────────────┐          │
│  │ Para cada regla:                         │          │
│  │ • Log de inicio de evaluación            │          │
│  │ • Evaluación de condiciones              │          │
│  │ • Log de condiciones cumplidas/no        │          │
│  │ • Log de resultado (éxito/fallo)         │          │
│  │ • Métricas de tiempo de ejecución        │          │
│  └──────────────────────────────────────────┘          │
│                    ↓                                    │
│  3. RESULTADO FINAL                                    │
│  ┌──────────────────────────────────────────┐          │
│  │ • Precio final calculado                 │          │
│  │ • Desglose detallado                     │          │
│  │ • Reglas aplicadas                       │          │
│  │ • Latencia de cálculo                    │          │
│  │ • Hash de facts para verificación        │          │
│  └──────────────────────────────────────────┘          │
│                    ↓                                    │
│  4. DEBUGGING DE NEGOCIO                               │
│  ┌──────────────────────────────────────────┐          │
│  │ En caso de fallo:                        │          │
│  │ • Tipo de error (código vs negocio)      │          │
│  │ • Regla fallida                          │          │
│  │ • Condiciones no cumplidas               │          │
│  │ • Recomendación de acción                │          │
│  └──────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 **Parámetros de Entrada (Facts)**

### **Estructura Completa**

```typescript
interface PricingFacts {
    // Datos de la grúa
    equipmentType: string;           // "grua-torre", "grua-movil", etc.
    equipmentCapacity: number;       // Capacidad en toneladas
    equipmentAge: number;            // Antigüedad en años
    equipmentCondition: string;      // "excelente", "bueno", "regular"
    
    // Datos del contrato
    contractDuration: number;        // Duración en meses
    contractType: string;            // "arriendo", "venta", "servicio"
    startDate: Date;                 // Fecha de inicio
    endDate: Date;                   // Fecha de fin
    
    // Datos del proyecto
    projectLocation: string;         // "Santiago", "Valparaíso", etc.
    projectType: string;             // "construccion", "mineria", etc.
    projectComplexity: string;       // "baja", "media", "alta"
    
    // Datos del cliente
    clientSegment: string;           // "corporativo", "pyme", etc.
    clientCreditRating: string;      // "AAA", "AA", "A", etc.
    clientHistoricalValue: number;   // Valor histórico de contratos
    
    // Datos operacionales
    requiresOperator: boolean;       // true/false
    operatorExperience: string;      // "junior", "senior", "expert"
    requiresMaintenance: boolean;    // true/false
    maintenanceLevel: string;        // "basico", "completo", "premium"
    
    // Datos de costos base
    baseCost: number;                // Costo base en CLP
    currency: string;                // "CLP", "USD", etc.
    
    // Metadata
    tariffVersionId: number;         // ID de versión de tarifa
    calculationDate: Date;           // Fecha de cálculo
}
```

### **Hash de Verificación**

```typescript
// Hash SHA-256 de los facts para verificación de consistencia
const factsHash = calculateFactsHash(facts);
// Ejemplo: "a1b2c3d4e5f67890"

// Permite verificar rápidamente si dos cálculos usaron los mismos parámetros
```

---

## 🔍 **Evaluación de Reglas**

### **Estructura de una Regla**

```typescript
interface Rule {
    ruleName: string;                // "DESCUENTO_CLIENTE_CORPORATIVO"
    ruleId: string;                  // "RULE_001"
    ruleVersion: string;             // "1.2.0"
    priority: number;                // 100 (mayor = más prioritaria)
    
    conditions: Condition[];         // Condiciones a evaluar
    action: string;                  // "APPLY_DISCOUNT"
    
    onSuccess: string;               // Evento si se cumple
    onFailure: string;               // Evento si no se cumple
}

interface Condition {
    conditionName: string;           // "CLIENT_IS_CORPORATE"
    expression: string;              // "clientSegment === 'corporativo'"
    expectedValue: any;              // "corporativo"
}
```

### **Ejemplo de Evaluación**

```typescript
// Regla: DESCUENTO_CLIENTE_CORPORATIVO
{
    ruleName: "DESCUENTO_CLIENTE_CORPORATIVO",
    ruleId: "RULE_001",
    ruleVersion: "1.2.0",
    priority: 100,
    
    conditions: [
        {
            conditionName: "CLIENT_IS_CORPORATE",
            expression: "clientSegment === 'corporativo'",
            expectedValue: "corporativo",
            actualValue: "corporativo",  // ✅ Cumplida
            met: true
        },
        {
            conditionName: "CONTRACT_DURATION_MIN",
            expression: "contractDuration >= 12",
            expectedValue: 12,
            actualValue: 24,  // ✅ Cumplida
            met: true
        },
        {
            conditionName: "HISTORICAL_VALUE_MIN",
            expression: "clientHistoricalValue >= 10000000",
            expectedValue: 10000000,
            actualValue: 15000000,  // ✅ Cumplida
            met: true
        }
    ],
    
    allConditionsMet: true,  // ✅ Todas cumplidas
    action: "APPLY_DISCOUNT",
    result: { discount: 0.15 },  // 15% de descuento
    executionTime: 2.5,  // 2.5ms
    onSuccess: "DISCOUNT_APPLIED"
}
```

---

## 🚨 **Debugging de Negocio**

### **Caso 1: Error de Lógica de Negocio**

**Problema:** Precio no calculado porque una regla no se cumplió

```json
{
  "eventType": "RULE_EVALUATION_FAILURE",
  "ruleName": "DESCUENTO_CLIENTE_CORPORATIVO",
  "ruleId": "RULE_001",
  "allConditionsMet": false,
  "failedConditions": [
    {
      "conditionName": "HISTORICAL_VALUE_MIN",
      "expression": "clientHistoricalValue >= 10000000",
      "expectedValue": 10000000,
      "actualValue": 5000000,
      "reason": "Expected 10000000, got 5000000"
    }
  ],
  "debugging": {
    "type": "BUSINESS_LOGIC_ERROR",
    "recommendation": "Revisar condiciones de la regla o actualizar datos de entrada (facts)",
    "affectedFacts": ["clientHistoricalValue"],
    "requiresSoftwarePatch": false,
    "requiresBusinessRuleUpdate": true
  }
}
```

**Diagnóstico:**
- ✅ **Tipo**: Error de lógica de negocio
- ✅ **Causa**: Cliente no cumple requisito de valor histórico mínimo
- ✅ **Solución**: Actualizar regla de negocio o ajustar datos del cliente
- ❌ **NO requiere** parche de software

---

### **Caso 2: Excepción de Código**

**Problema:** Excepción en el motor de reglas

```json
{
  "eventType": "RULE_ENGINE_EXCEPTION",
  "ruleName": "CALCULO_COSTO_OPERADOR",
  "errorType": "RULE_ENGINE_EXCEPTION",
  "errorMessage": "Cannot read property 'experience' of undefined",
  "errorStack": "TypeError: Cannot read property 'experience' of undefined\n    at evaluateRule...",
  "debugging": {
    "type": "CODE_EXCEPTION",
    "severity": "CRITICAL",
    "recommendation": "REQUIERE PARCHE DE SOFTWARE - Revisar stack trace y corregir código",
    "requiresSoftwarePatch": true,
    "requiresBusinessRuleUpdate": false
  }
}
```

**Diagnóstico:**
- ✅ **Tipo**: Excepción de código
- ✅ **Causa**: Error de programación (null pointer)
- ✅ **Solución**: Parche de software para manejar caso null
- ✅ **Requiere** parche de software

---

### **Caso 3: Excepción XML**

**Problema:** Error en definición XML de la regla

```json
{
  "eventType": "XML_EXCEPTION",
  "ruleName": "AJUSTE_UBICACION_GEOGRAFICA",
  "errorType": "XML_EXCEPTION",
  "errorMessage": "Invalid XML: Unexpected closing tag at line 45",
  "xmlContent": "<rule><name>AJUSTE_UBICACION...</rule>",
  "debugging": {
    "type": "CODE_EXCEPTION",
    "severity": "CRITICAL",
    "recommendation": "REQUIERE PARCHE DE SOFTWARE - Revisar definición XML de la regla",
    "requiresSoftwarePatch": true,
    "requiresBusinessRuleUpdate": false
  }
}
```

**Diagnóstico:**
- ✅ **Tipo**: Excepción de código (XML mal formado)
- ✅ **Causa**: Error en definición de regla
- ✅ **Solución**: Corregir XML de la regla
- ✅ **Requiere** parche de software

---

## 📈 **Métricas de Rendimiento**

### **Métricas Capturadas**

```json
{
  "quoteId": 12345,
  "performance": {
    "calculation_latency_ms": 234,
    "rules_evaluated": 15,
    "rules_applied": 8,
    "avg_rule_execution_time_ms": 15.6,
    "slowest_rule": {
      "name": "CALCULO_COSTO_MANTENIMIENTO",
      "time": 45
    },
    "fastest_rule": {
      "name": "VALIDACION_BASICA",
      "time": 2
    }
  },
  "sla": {
    "target_latency_ms": 500,
    "actual_latency_ms": 234,
    "within_sla": true
  }
}
```

---

## 💻 **Ejemplo de Uso**

### **Servicio de Pricing Engine**

```typescript
import { Injectable } from '@nestjs/common';
import { PricingEngineLogger, PricingFacts, RuleResult } from '../common/pricing/pricing-engine-logger';

@Injectable()
export class PricingEngineService {
    private readonly logger = new PricingEngineLogger();

    async calculatePrice(quoteId: number, facts: PricingFacts): Promise<number> {
        const startTime = Date.now();
        
        try {
            // 1. Log de inicio de cálculo
            this.logger.logCalculationStart(quoteId, facts);
            
            // 2. Evaluar reglas
            const rulesApplied: string[] = [];
            let finalPrice = facts.baseCost;
            
            const rules = await this.loadRules();
            
            for (const rule of rules) {
                try {
                    // Log de inicio de evaluación de regla
                    this.logger.logRuleEvaluationStart(rule.ruleName, rule.ruleId, facts);
                    
                    // Evaluar regla
                    const result = await this.evaluateRule(rule, facts);
                    
                    if (result.allConditionsMet) {
                        // Regla aplicada exitosamente
                        this.logger.logRuleEvaluationSuccess(result);
                        rulesApplied.push(rule.ruleName);
                        
                        // Aplicar resultado
                        finalPrice = this.applyRuleResult(finalPrice, result);
                    } else {
                        // Regla no aplicada (condiciones no cumplidas)
                        this.logger.logRuleEvaluationFailure(result, facts);
                    }
                } catch (error) {
                    // Excepción en evaluación de regla
                    this.logger.logRuleEngineException(error, rule.ruleName, facts);
                    throw error;
                }
            }
            
            // 3. Calcular latencia
            const calculationLatency = Date.now() - startTime;
            
            // 4. Log de éxito
            const result = {
                quoteId,
                success: true,
                finalPrice,
                currency: facts.currency,
                breakdown: this.calculateBreakdown(finalPrice),
                rulesApplied,
                rulesEvaluated: rules.length,
                calculationLatency,
                factsHash: this.calculateFactsHash(facts),
            };
            
            this.logger.logCalculationSuccess(result);
            
            // 5. Log de métricas de rendimiento
            this.logger.logPerformanceMetrics(quoteId, {
                totalLatency: calculationLatency,
                rulesEvaluated: rules.length,
                rulesApplied: rulesApplied.length,
                avgRuleExecutionTime: calculationLatency / rules.length,
                slowestRule: { name: 'RULE_X', time: 45 },
                fastestRule: { name: 'RULE_Y', time: 2 },
            });
            
            return finalPrice;
            
        } catch (error) {
            // Log de fallo
            const calculationLatency = Date.now() - startTime;
            this.logger.logCalculationFailure(
                quoteId,
                facts,
                {
                    type: error.name === 'RuleEngineException' ? 'RULE_ENGINE_EXCEPTION' : 'BUSINESS_LOGIC_ERROR',
                    message: error.message,
                    ruleName: error.ruleName,
                },
                0,
                calculationLatency
            );
            
            throw error;
        }
    }
    
    private async evaluateRule(rule: any, facts: PricingFacts): Promise<RuleResult> {
        const startTime = Date.now();
        const conditionResults = [];
        
        // Evaluar cada condición
        for (const condition of rule.conditions) {
            const conditionStart = Date.now();
            const actualValue = this.evaluateExpression(condition.expression, facts);
            const met = actualValue === condition.expectedValue;
            
            const conditionResult = {
                conditionName: condition.conditionName,
                expression: condition.expression,
                expectedValue: condition.expectedValue,
                actualValue,
                met,
                evaluationTime: Date.now() - conditionStart,
            };
            
            conditionResults.push(conditionResult);
            
            // Log de condición
            if (met) {
                this.logger.logConditionMet(conditionResult, rule.ruleName);
            } else {
                this.logger.logConditionNotMet(conditionResult, rule.ruleName);
            }
        }
        
        return {
            ruleName: rule.ruleName,
            ruleId: rule.ruleId,
            ruleVersion: rule.ruleVersion,
            priority: rule.priority,
            conditions: conditionResults,
            allConditionsMet: conditionResults.every(c => c.met),
            action: rule.action,
            result: rule.result,
            executionTime: Date.now() - startTime,
            onSuccess: rule.onSuccess,
            onFailure: rule.onFailure,
        };
    }
}
```

---

## 🔍 **Reconstrucción Forense**

### **Búsqueda en Kibana**

```
# Buscar todos los logs de una cotización específica
quoteId: 12345

# Buscar por hash de facts (verificar consistencia)
factsHash: "a1b2c3d4e5f67890"

# Buscar reglas fallidas
eventType: "RULE_EVALUATION_FAILURE" AND quoteId: 12345

# Buscar excepciones de código
eventType: ("RULE_ENGINE_EXCEPTION" OR "XML_EXCEPTION") AND quoteId: 12345
```

### **Timeline de Reconstrucción**

```
trace_id: abc-123-def-456, quoteId: 12345

08:00:00.000 │ PRICING_CALC_START
            │ Facts: { equipmentType: "grua-torre", capacity: 50, ... }
            │ Hash: a1b2c3d4e5f67890

08:00:00.010 │ RULE_EVALUATION_START
            │ Rule: VALIDACION_BASICA

08:00:00.012 │ RULE_CONDITION_MET
            │ Condition: EQUIPMENT_TYPE_VALID

08:00:00.014 │ RULE_EVALUATION_SUCCESS
            │ Rule: VALIDACION_BASICA (2ms)

08:00:00.020 │ RULE_EVALUATION_START
            │ Rule: DESCUENTO_CLIENTE_CORPORATIVO

08:00:00.022 │ RULE_CONDITION_MET
            │ Condition: CLIENT_IS_CORPORATE

08:00:00.024 │ RULE_CONDITION_NOT_MET
            │ Condition: HISTORICAL_VALUE_MIN
            │ Expected: 10000000, Got: 5000000

08:00:00.026 │ RULE_EVALUATION_FAILURE
            │ Rule: DESCUENTO_CLIENTE_CORPORATIVO
            │ Reason: BUSINESS_LOGIC_ERROR

... (más reglas)

08:00:00.234 │ PRICING_CALC_SUCCESS
            │ Final Price: 1,500,000 CLP
            │ Rules Applied: 8/15
            │ Latency: 234ms
```

---

## 🎯 **Beneficios**

✅ **Reconstrucción Forense**: Reconstruir cualquier decisión financiera  
✅ **Debugging de Negocio**: Distinguir errores de código vs lógica  
✅ **Verificación de Consistencia**: Hash de facts para validación  
✅ **Métricas de Rendimiento**: Latencia y SLA monitoring  
✅ **Auditoría Completa**: Trazabilidad de cada regla evaluada  
✅ **Resolución Rápida**: Identificar causa raíz inmediatamente  

---

**El Pricing Engine Logger proporciona trazabilidad completa para garantizar la confiabilidad de decisiones financieras en sistemas B2B industriales.** 🚀
