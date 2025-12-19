# Monitoreo del Funnel de Ventas B2B (Quotation Funnel)

## 🎯 Objetivo

Monitorear el **rendimiento comercial** del cotizador correlacionando logs de eventos con las fases del proceso de ventas B2B, identificando cuellos de botella y correlacionando abandono con problemas técnicos.

---

## 🏗️ **Arquitectura del Funnel**

```
┌─────────────────────────────────────────────────────────┐
│         FUNNEL DE VENTAS B2B - 7 ETAPAS                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. PROSPECTING (Prospección)                          │
│     └─ Cliente potencial identificado                  │
│                    ↓ (Conversión: 60%)                  │
│  2. CONNECTION (Conexión)                              │
│     └─ Primer contacto establecido                     │
│                    ↓ (Conversión: 50%)                  │
│  3. OPPORTUNITY (Oportunidad)                          │
│     └─ Necesidad identificada, cotización solicitada   │
│                    ↓ (Conversión: 70%)                  │
│  4. PROPOSAL_PRESENTED (Propuesta Presentada)          │
│     └─ Cotización enviada al cliente                   │
│                    ↓ (Conversión: 40%)                  │
│  5. NEGOTIATION (Negociación)                          │
│     └─ Cliente está negociando términos                │
│                    ↓ (Conversión: 60%)                  │
│  6. CLOSED_WON / CLOSED_LOST (Cierre)                  │
│     └─ Cotización aceptada o rechazada                 │
│                    ↓ (Si ganó: 80%)                     │
│  7. RETENTION (Fidelización)                           │
│     └─ Cliente recurrente                              │
│                                                         │
│  Estados Adicionales:                                  │
│  • ABANDONED: Abandonado en cualquier etapa            │
│  • EXPIRED: Expirado sin respuesta                     │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 **Eventos de Conversión**

### **Transiciones Exitosas**

```typescript
// 1. Prospección → Conexión
PROSPECTING_TO_CONNECTION

// 2. Conexión → Oportunidad
CONNECTION_TO_OPPORTUNITY

// 3. Oportunidad → Propuesta
OPPORTUNITY_TO_PROPOSAL

// 4. Propuesta → Negociación
PROPOSAL_TO_NEGOTIATION

// 5. Negociación → Cierre Ganado
NEGOTIATION_TO_CLOSED_WON

// 6. Cierre Ganado → Fidelización
CLOSED_WON_TO_RETENTION
```

### **Eventos de Abandono**

```typescript
ABANDONED_AT_CONNECTION
ABANDONED_AT_OPPORTUNITY
ABANDONED_AT_PROPOSAL
ABANDONED_AT_NEGOTIATION
```

### **Eventos de Pérdida**

```typescript
NEGOTIATION_TO_CLOSED_LOST
EXPIRED_AT_PROPOSAL
EXPIRED_AT_NEGOTIATION
```

---

## 🚨 **Razones de Abandono**

### **Razones Técnicas (Requieren Fix)**

```typescript
HIGH_LATENCY           // Latencia alta en cálculo
CALCULATION_ERROR      // Error en cálculo de precio
SYSTEM_ERROR          // Error del sistema
TIMEOUT               // Timeout en operación
```

### **Razones de Usabilidad**

```typescript
POOR_UX               // Mala experiencia de usuario
COMPLEX_PROCESS       // Proceso muy complejo
MISSING_INFORMATION   // Información faltante
```

### **Razones de Negocio**

```typescript
PRICE_TOO_HIGH        // Precio muy alto
COMPETITOR_OFFER      // Oferta de competidor
NO_BUDGET             // Sin presupuesto
PROJECT_CANCELLED     // Proyecto cancelado
NO_RESPONSE           // Cliente no responde
```

---

## 💰 **Componentes de Costo Desagregados**

### **Estructura Completa (25 Componentes)**

```typescript
interface CostBreakdown {
    // 1. COSTOS BASE
    baseCost: number;
    
    // 2. COSTOS DE EQUIPO (4 componentes)
    equipmentRentalCost: number;
    equipmentDepreciation: number;
    equipmentMaintenance: number;
    equipmentInsurance: number;
    
    // 3. COSTOS DE OPERADOR (3 componentes)
    operatorSalary: number;
    operatorBenefits: number;
    operatorTraining: number;
    
    // 4. COSTOS LOGÍSTICOS (4 componentes)
    transportationCost: number;
    ltlFreightCost: number;        // ← CRÍTICO para análisis
    fuelCost: number;
    tollsCost: number;
    
    // 5. COSTOS DE PROYECTO (3 componentes)
    siteSetupCost: number;
    dismantlingCost: number;
    permitsCost: number;
    
    // 6. AJUSTES Y DESCUENTOS (5 componentes)
    locationAdjustment: number;
    seasonalAdjustment: number;
    volumeDiscount: number;
    clientDiscount: number;
    promotionalDiscount: number;
    
    // 7. IMPUESTOS Y MÁRGENES (3 componentes)
    taxes: number;
    profitMargin: number;
    contingency: number;
    
    // 8. TOTALES
    subtotal: number;
    total: number;
}
```

### **Ejemplo de Desglose**

```json
{
  "quoteId": 12345,
  "costBreakdown": {
    "baseCost": 500000,
    
    "equipmentCosts": {
      "rental": 300000,
      "depreciation": 50000,
      "maintenance": 30000,
      "insurance": 20000,
      "total": 400000
    },
    
    "operatorCosts": {
      "salary": 200000,
      "benefits": 50000,
      "training": 10000,
      "total": 260000
    },
    
    "logisticsCosts": {
      "transportation": 80000,
      "ltlFreight": 120000,      // ← Tarifa LTL
      "fuel": 30000,
      "tolls": 10000,
      "total": 240000
    },
    
    "projectCosts": {
      "siteSetup": 50000,
      "dismantling": 40000,
      "permits": 10000,
      "total": 100000
    },
    
    "adjustments": {
      "location": 50000,
      "seasonal": 20000,
      "volumeDiscount": -30000,
      "clientDiscount": -50000,
      "promotional": -20000,
      "total": -30000
    },
    
    "taxesAndMargins": {
      "taxes": 190000,           // 19% IVA
      "profitMargin": 150000,    // 15% margen
      "contingency": 30000,      // 3% contingencia
      "total": 370000
    },
    
    "subtotal": 1340000,
    "total": 1500000,
    "currency": "CLP"
  },
  
  "analytics": {
    "equipmentCostPercentage": 26.7,
    "operatorCostPercentage": 17.3,
    "logisticsCostPercentage": 16.0,
    "profitMarginPercentage": 10.0
  }
}
```

---

## 📈 **Métricas del Funnel**

### **Métricas por Etapa**

```typescript
interface FunnelMetrics {
    stage: QuotationFunnelStage;
    count: number;                    // Cantidad de cotizaciones
    conversionRate: number;           // Tasa de conversión (%)
    abandonmentRate: number;          // Tasa de abandono (%)
    avgTimeInStage: number;           // Tiempo promedio (horas)
    avgQuoteValue: number;            // Valor promedio
}
```

### **Ejemplo de Métricas**

```json
{
  "funnel": {
    "stages": [
      {
        "stage": "prospecting",
        "count": 1000,
        "conversionRate": 60,
        "abandonmentRate": 10,
        "avgTimeInStage": 24,
        "avgQuoteValue": 0
      },
      {
        "stage": "connection",
        "count": 600,
        "conversionRate": 50,
        "abandonmentRate": 15,
        "avgTimeInStage": 48,
        "avgQuoteValue": 0
      },
      {
        "stage": "opportunity",
        "count": 300,
        "conversionRate": 70,
        "abandonmentRate": 10,
        "avgTimeInStage": 72,
        "avgQuoteValue": 1200000
      },
      {
        "stage": "proposal_presented",
        "count": 210,
        "conversionRate": 40,
        "abandonmentRate": 20,
        "avgTimeInStage": 120,
        "avgQuoteValue": 1500000
      },
      {
        "stage": "negotiation",
        "count": 84,
        "conversionRate": 60,
        "abandonmentRate": 15,
        "avgTimeInStage": 168,
        "avgQuoteValue": 1400000
      },
      {
        "stage": "closed_won",
        "count": 50,
        "conversionRate": 80,
        "abandonmentRate": 0,
        "avgTimeInStage": 24,
        "avgQuoteValue": 1450000
      }
    ],
    "summary": {
      "totalQuotes": 1000,
      "avgConversionRate": 60,
      "avgAbandonmentRate": 11.7,
      "healthScore": 48.3
    }
  }
}
```

---

## 🔍 **Correlación: Abandono vs Problemas Técnicos**

### **Análisis de Correlación**

```json
{
  "eventType": "ABANDONMENT_CORRELATION_ANALYSIS",
  "period": "last_7_days",
  "correlation": {
    "highLatencyAbandonments": 45,
    "errorRelatedAbandonments": 23,
    "totalAbandonments": 120,
    "technicalAbandonmentRate": 56.7
  },
  "latency": {
    "avgAtAbandonment": 1250,          // ms
    "avgNormal": 450,                  // ms
    "difference": 800,                 // ms
    "percentageIncrease": 177.8        // %
  },
  "analysis": {
    "isTechnicalIssue": true,
    "recommendation": "CRÍTICO: Optimizar rendimiento del sistema - alta correlación entre latencia y abandono"
  }
}
```

**Interpretación:**
- ✅ **56.7%** de abandonos relacionados con problemas técnicos
- ✅ Latencia **177.8% mayor** en abandonos vs normal
- ✅ **ACCIÓN REQUERIDA**: Optimizar rendimiento

---

## 💻 **Ejemplo de Uso**

### **Servicio de Cotización**

```typescript
import { Injectable } from '@nestjs/common';
import { 
    QuotationFunnelLogger, 
    QuotationFunnelStage, 
    FunnelConversionEvent,
    AbandonmentReason,
    CostBreakdown 
} from '../common/quotation/quotation-funnel-logger';

@Injectable()
export class CotizacionService {
    private readonly funnelLogger = new QuotationFunnelLogger();

    async createQuote(data: any): Promise<any> {
        const startTime = Date.now();
        
        try {
            // 1. Crear cotización (etapa: OPPORTUNITY)
            const quote = await this.quoteRepository.save(data);
            
            // 2. Log de transición: CONNECTION → OPPORTUNITY
            this.funnelLogger.logFunnelTransition({
                quoteId: quote.id,
                quoteNumber: quote.numero_cotizacion,
                fromStage: QuotationFunnelStage.CONNECTION,
                toStage: QuotationFunnelStage.OPPORTUNITY,
                transitionEvent: FunnelConversionEvent.CONNECTION_TO_OPPORTUNITY,
                timestamp: new Date(),
                timeInPreviousStage: 48, // 48 horas en CONNECTION
                clientRut: quote.cliente_rut,
                clientSegment: quote.cliente_segmento,
                quoteValue: quote.monto_total,
                currency: 'CLP',
            });
            
            return quote;
            
        } catch (error) {
            // Log de abandono por error del sistema
            this.funnelLogger.logAbandonment(
                0,
                'N/A',
                QuotationFunnelStage.OPPORTUNITY,
                AbandonmentReason.SYSTEM_ERROR,
                {
                    clientRut: data.cliente_rut,
                    quoteValue: 0,
                    timeInStage: (Date.now() - startTime) / 1000 / 3600,
                    systemErrors: 1,
                    errorMessages: [error.message],
                }
            );
            
            throw error;
        }
    }

    async sendQuote(quoteId: number): Promise<void> {
        const quote = await this.quoteRepository.findOne(quoteId);
        const startTime = Date.now();
        
        try {
            // Calcular precio
            const calculationLatency = Date.now() - startTime;
            
            // Verificar si latencia es alta
            if (calculationLatency > 2000) {
                // Log de abandono por alta latencia
                this.funnelLogger.logAbandonment(
                    quoteId,
                    quote.numero_cotizacion,
                    QuotationFunnelStage.OPPORTUNITY,
                    AbandonmentReason.HIGH_LATENCY,
                    {
                        clientRut: quote.cliente_rut,
                        quoteValue: quote.monto_total,
                        timeInStage: 2,
                        calculationLatency,
                    }
                );
                
                throw new Error('Calculation timeout');
            }
            
            // Enviar cotización
            await this.sendEmail(quote);
            
            // Log de transición: OPPORTUNITY → PROPOSAL_PRESENTED
            this.funnelLogger.logFunnelTransition({
                quoteId: quote.id,
                quoteNumber: quote.numero_cotizacion,
                fromStage: QuotationFunnelStage.OPPORTUNITY,
                toStage: QuotationFunnelStage.PROPOSAL_PRESENTED,
                transitionEvent: FunnelConversionEvent.OPPORTUNITY_TO_PROPOSAL,
                timestamp: new Date(),
                timeInPreviousStage: 72,
                clientRut: quote.cliente_rut,
                clientSegment: quote.cliente_segmento,
                quoteValue: quote.monto_total,
                currency: 'CLP',
                calculationLatency,
            });
            
            // Log de componentes de costo
            const breakdown: CostBreakdown = {
                baseCost: 500000,
                equipmentRentalCost: 300000,
                equipmentDepreciation: 50000,
                equipmentMaintenance: 30000,
                equipmentInsurance: 20000,
                operatorSalary: 200000,
                operatorBenefits: 50000,
                operatorTraining: 10000,
                transportationCost: 80000,
                ltlFreightCost: 120000,
                fuelCost: 30000,
                tollsCost: 10000,
                siteSetupCost: 50000,
                dismantlingCost: 40000,
                permitsCost: 10000,
                locationAdjustment: 50000,
                seasonalAdjustment: 20000,
                volumeDiscount: 30000,
                clientDiscount: 50000,
                promotionalDiscount: 20000,
                taxes: 190000,
                profitMargin: 150000,
                contingency: 30000,
                subtotal: 1340000,
                total: 1500000,
                currency: 'CLP',
                calculatedAt: new Date(),
                tariffVersionId: 3,
            };
            
            this.funnelLogger.logCostBreakdown(
                quoteId,
                quote.numero_cotizacion,
                breakdown
            );
            
        } catch (error) {
            throw error;
        }
    }

    async acceptQuote(quoteId: number): Promise<void> {
        const quote = await this.quoteRepository.findOne(quoteId);
        
        // Log de transición: NEGOTIATION → CLOSED_WON
        this.funnelLogger.logFunnelTransition({
            quoteId: quote.id,
            quoteNumber: quote.numero_cotizacion,
            fromStage: QuotationFunnelStage.NEGOTIATION,
            toStage: QuotationFunnelStage.CLOSED_WON,
            transitionEvent: FunnelConversionEvent.NEGOTIATION_TO_CLOSED_WON,
            timestamp: new Date(),
            timeInPreviousStage: 168,
            clientRut: quote.cliente_rut,
            clientSegment: quote.cliente_segmento,
            quoteValue: quote.monto_total,
            currency: 'CLP',
        });
    }
}
```

---

## 📊 **Dashboard de Funnel en Kibana**

### **Visualización 1: Embudo de Conversión**

```json
{
  "title": "Funnel de Cotizaciones",
  "type": "funnel",
  "data": [
    { "stage": "Prospección", "count": 1000 },
    { "stage": "Conexión", "count": 600 },
    { "stage": "Oportunidad", "count": 300 },
    { "stage": "Propuesta", "count": 210 },
    { "stage": "Negociación", "count": 84 },
    { "stage": "Cierre Ganado", "count": 50 }
  ]
}
```

### **Visualización 2: Tasa de Abandono por Etapa**

```json
{
  "title": "Tasa de Abandono por Etapa",
  "type": "bar_chart",
  "data": [
    { "stage": "Conexión", "abandonmentRate": 15 },
    { "stage": "Oportunidad", "abandonmentRate": 10 },
    { "stage": "Propuesta", "abandonmentRate": 20 },
    { "stage": "Negociación", "abandonmentRate": 15 }
  ]
}
```

### **Visualización 3: Correlación Latencia vs Abandono**

```json
{
  "title": "Latencia vs Tasa de Abandono",
  "type": "scatter_plot",
  "x_axis": "Latencia (ms)",
  "y_axis": "Tasa de Abandono (%)",
  "data": [
    { "latency": 450, "abandonmentRate": 10 },
    { "latency": 1250, "abandonmentRate": 35 },
    { "latency": 2000, "abandonmentRate": 60 }
  ]
}
```

---

## 🎯 **Beneficios**

✅ **Monitoreo Comercial**: Visibilidad del rendimiento del funnel  
✅ **Identificación de Cuellos de Botella**: Detectar etapas problemáticas  
✅ **Correlación Técnica**: Vincular abandono con problemas de rendimiento  
✅ **Análisis Financiero**: Componentes de costo para modelos predictivos  
✅ **Optimización de Conversión**: Datos para mejorar tasas de cierre  
✅ **Prevención de Pérdidas**: Alertas tempranas de abandono  

---

**El monitoreo del funnel permite correlacionar el rendimiento comercial con la salud técnica del sistema, identificando oportunidades de optimización tanto de negocio como de código.** 🚀
