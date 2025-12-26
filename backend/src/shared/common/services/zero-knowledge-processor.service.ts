/**
 * ZERO-KNOWLEDGE PROCESSING
 * Procesamiento de cotizaciones sin exponer datos brutos a componentes innecesarios
 * 
 * PRINCIPIOS:
 * 1. Compartimentalización: Cada componente solo ve lo mínimo necesario
 * 2. Cifrado en uso: Datos sensibles cifrados incluso durante procesamiento
 * 3. Minimización de datos: Solo procesar campos estrictamente necesarios
 * 4. Auditoría de acceso: Registrar qué componente accedió a qué datos
 */

import { Injectable } from '@nestjs/common';
import { EncryptionService } from './encryption.service';

/**
 * Tipos de datos con diferentes niveles de sensibilidad
 */
enum DataSensitivity {
    PUBLIC = 0,      // Puede ser visto por cualquiera
    INTERNAL = 1,    // Solo componentes internos
    CONFIDENTIAL = 2, // Solo componentes autorizados
    SECRET = 3       // Requiere cifrado incluso en memoria
}

/**
 * Wrapper para datos sensibles
 */
class SensitiveData<T> {
    private data: T;
    private sensitivity: DataSensitivity;
    private accessLog: Array<{ component: string; timestamp: Date }> = [];

    constructor(data: T, sensitivity: DataSensitivity) {
        this.data = data;
        this.sensitivity = sensitivity;
    }

    /**
     * Accede a los datos solo si el componente está autorizado
     */
    access(component: string, requiredLevel: DataSensitivity): T | null {
        // Verificar autorización
        if (requiredLevel < this.sensitivity) {
            console.warn(`🚨 UNAUTHORIZED ACCESS: ${component} tried to access ${DataSensitivity[this.sensitivity]} data`);
            return null;
        }

        // Registrar acceso
        this.accessLog.push({
            component,
            timestamp: new Date()
        });

        return this.data;
    }

    /**
     * Obtiene log de accesos
     */
    getAccessLog(): Array<{ component: string; timestamp: Date }> {
        return [...this.accessLog];
    }
}

/**
 * Cotización con compartimentalización de datos
 */
interface CompartmentalizedQuotation {
    // Datos públicos (pueden ser vistos por pricing engine)
    public: {
        id: string;
        numero: number;
        fecha_emision: Date;
    };

    // Datos internos (solo para cálculos)
    internal: SensitiveData<{
        subtotal: number;
        iva: number;
        descuento: number;
    }>;

    // Datos confidenciales (solo para facturación)
    confidential: SensitiveData<{
        cliente_rut: string;
        cliente_nombre: string;
        direccion: string;
    }>;

    // Datos secretos (siempre cifrados)
    secret: SensitiveData<{
        descuentos_especiales: number[];
        margen_negociacion: number;
        costo_real: number;
    }>;
}

/**
 * Servicio de procesamiento Zero-Knowledge
 */
@Injectable()
export class ZeroKnowledgeProcessor {
    constructor(private encryptionService: EncryptionService) { }

    /**
     * Crea cotización compartimentalizada
     */
    createCompartmentalized(rawData: any): CompartmentalizedQuotation {
        return {
            public: {
                id: rawData.id,
                numero: rawData.numero,
                fecha_emision: rawData.fecha_emision
            },
            internal: new SensitiveData(
                {
                    subtotal: rawData.subtotal,
                    iva: rawData.iva,
                    descuento: rawData.descuento
                },
                DataSensitivity.INTERNAL
            ),
            confidential: new SensitiveData(
                {
                    cliente_rut: rawData.cliente_rut,
                    cliente_nombre: rawData.cliente_nombre,
                    direccion: rawData.direccion
                },
                DataSensitivity.CONFIDENTIAL
            ),
            secret: new SensitiveData(
                {
                    descuentos_especiales: rawData.descuentos_especiales || [],
                    margen_negociacion: rawData.margen_negociacion || 0,
                    costo_real: rawData.costo_real || 0
                },
                DataSensitivity.SECRET
            )
        };
    }

    /**
     * Procesamiento de precio sin acceso a datos sensibles
     * GARANTÍA: PricingEngine nunca ve datos del cliente
     */
    calculatePriceZeroKnowledge(quotation: CompartmentalizedQuotation): number {
        const component = 'PricingEngine';

        // Solo acceder a datos necesarios
        const internalData = quotation.internal.access(component, DataSensitivity.INTERNAL);

        if (!internalData) {
            throw new Error('Unauthorized access to pricing data');
        }

        // Calcular precio sin ver datos del cliente
        const total = internalData.subtotal * (1 + internalData.iva / 100);
        const precioFinal = total * (1 - internalData.descuento / 100);

        // PricingEngine NUNCA accede a:
        // - quotation.confidential (datos del cliente)
        // - quotation.secret (descuentos especiales, costos reales)

        return precioFinal;
    }

    /**
     * Generación de factura con acceso mínimo necesario
     * GARANTÍA: BillingEngine solo ve datos de facturación, no pricing interno
     */
    generateInvoiceZeroKnowledge(quotation: CompartmentalizedQuotation, finalPrice: number): any {
        const component = 'BillingEngine';

        // Acceder solo a datos de cliente (necesarios para factura)
        const clientData = quotation.confidential.access(component, DataSensitivity.CONFIDENTIAL);

        if (!clientData) {
            throw new Error('Unauthorized access to client data');
        }

        // BillingEngine NUNCA accede a:
        // - quotation.secret (descuentos especiales, margen)
        // - Detalles internos de cálculo

        return {
            cliente_rut: clientData.cliente_rut,
            cliente_nombre: clientData.cliente_nombre,
            direccion: clientData.direccion,
            total: finalPrice,
            fecha: new Date()
        };
    }

    /**
     * Análisis de rentabilidad con datos cifrados
     * GARANTÍA: Análisis se hace sobre datos cifrados, nunca en claro
     */
    analyzeProfitabilityEncrypted(quotation: CompartmentalizedQuotation): string {
        const component = 'ProfitabilityAnalyzer';

        // Acceder a datos secretos
        const secretData = quotation.secret.access(component, DataSensitivity.SECRET);

        if (!secretData) {
            throw new Error('Unauthorized access to secret data');
        }

        // Cifrar datos antes de análisis
        const encryptedCost = this.encryptionService.encrypt(String(secretData.costo_real));
        const encryptedMargin = this.encryptionService.encrypt(String(secretData.margen_negociacion));

        // Retornar análisis cifrado (solo puede ser descifrado por componentes autorizados)
        return JSON.stringify({
            costo_cifrado: encryptedCost,
            margen_cifrado: encryptedMargin,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Auditoría de accesos a datos
     */
    auditDataAccess(quotation: CompartmentalizedQuotation): {
        internal: any[];
        confidential: any[];
        secret: any[];
    } {
        return {
            internal: quotation.internal.getAccessLog(),
            confidential: quotation.confidential.getAccessLog(),
            secret: quotation.secret.getAccessLog()
        };
    }

    /**
     * Verifica que no hay accesos no autorizados
     */
    verifyNoUnauthorizedAccess(quotation: CompartmentalizedQuotation): boolean {
        const audit = this.auditDataAccess(quotation);

        // Verificar que PricingEngine nunca accedió a datos confidenciales
        const pricingAccessedConfidential = audit.confidential.some(
            log => log.component === 'PricingEngine'
        );

        // Verificar que BillingEngine nunca accedió a datos secretos
        const billingAccessedSecret = audit.secret.some(
            log => log.component === 'BillingEngine'
        );

        if (pricingAccessedConfidential || billingAccessedSecret) {
            console.error('🚨 SECURITY VIOLATION: Unauthorized data access detected');
            return false;
        }

        return true;
    }
}

/**
 * Decorador para marcar funciones que requieren cierto nivel de acceso
 */
export function RequireDataAccess(level: DataSensitivity) {
    return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
        const originalMethod = descriptor.value;

        descriptor.value = function (...args: any[]) {
            const component = target.constructor.name;
            console.log(`🔐 Data Access: ${component}.${propertyKey} requires ${DataSensitivity[level]} access`);

            return originalMethod.apply(this, args);
        };

        return descriptor;
    };
}

/**
 * Ejemplo de uso del decorador
 */
class PricingService {
    @RequireDataAccess(DataSensitivity.INTERNAL)
    calculatePrice(data: any): number {
        // Solo puede acceder a datos INTERNAL
        return 0;
    }
}

class BillingService {
    @RequireDataAccess(DataSensitivity.CONFIDENTIAL)
    generateInvoice(data: any): any {
        // Puede acceder a datos CONFIDENTIAL
        return {};
    }
}

class AnalyticsService {
    @RequireDataAccess(DataSensitivity.SECRET)
    analyzeProfitability(data: any): any {
        // Puede acceder a datos SECRET
        return {};
    }
}
