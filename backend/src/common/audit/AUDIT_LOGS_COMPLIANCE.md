# Cumplimiento Normativo y Logs de Auditoría

## 🎯 Objetivo

Implementar **logs de auditoría inmutables** para cumplimiento normativo y defensa contractual, con trazabilidad completa de cambios críticos y retención extendida.

---

## 🔒 **Características de Inmutabilidad**

### **1. Hash Encadenado (Blockchain-like)**

```typescript
{
  "auditId": "AUDIT-1703001234567-abc123",
  "eventType": "TARIFF_UPDATED",
  "timestamp": "2025-12-19T10:00:00.000Z",
  "immutable": {
    "hash": "a1b2c3d4e5f6...",           // Hash SHA-256 del evento
    "previousHash": "f6e5d4c3b2a1...",   // Hash del evento anterior
    "signature": "RSA-SHA256..."         // Firma digital (opcional)
  }
}
```

**Beneficios:**
✅ Detección de manipulación  
✅ Verificación de integridad  
✅ Cadena de custodia  
✅ Evidencia legal  

---

## 📋 **Tipos de Eventos de Auditoría**

### **1. Gestión de Usuarios (Retención: 7 años)**

```typescript
USER_CREATED
USER_DELETED
USER_UPDATED
USER_PASSWORD_CHANGED
USER_PASSWORD_RESET
```

### **2. Autenticación (Retención: 3 años)**

```typescript
LOGIN_SUCCESS
LOGIN_FAILURE
LOGOUT
SESSION_TIMEOUT
SESSION_TERMINATED
CREDENTIAL_VALIDATION_SUCCESS
CREDENTIAL_VALIDATION_FAILURE
```

### **3. Roles y Permisos (Retención: 7 años)**

```typescript
ROLE_CREATED
ROLE_DELETED
ROLE_UPDATED
ROLE_ASSIGNED
ROLE_REVOKED
PERMISSION_GRANTED
PERMISSION_REVOKED
```

### **4. Configuración Financiera (Retención: 10 años) ⚠️ CRÍTICO**

```typescript
TARIFF_CREATED
TARIFF_UPDATED
TARIFF_DELETED
TARIFF_VERSION_PUBLISHED
TARIFF_ACTIVATED
TARIFF_DEACTIVATED
```

### **5. Credenciales de Integración (Retención: 7 años)**

```typescript
ERP_CREDENTIALS_CREATED
ERP_CREDENTIALS_UPDATED
ERP_CREDENTIALS_DELETED
ERP_CREDENTIALS_ROTATED
```

### **6. Políticas de Auditoría (Retención: 10 años) ⚠️ META-AUDITORÍA**

```typescript
AUDIT_POLICY_CREATED
AUDIT_POLICY_UPDATED
AUDIT_POLICY_DELETED
AUDIT_LOG_RETENTION_CHANGED
```

### **7. Cotizaciones (Retención: 10 años) ⚠️ DEFENSA CONTRACTUAL**

```typescript
QUOTE_CREATED_AUDIT
QUOTE_UPDATED_AUDIT
QUOTE_DELETED_AUDIT
QUOTE_APPROVED_AUDIT
QUOTE_REJECTED_AUDIT
```

---

## 🔐 **Trazabilidad Contractual**

### **Requisito Crítico**

Cada cotización debe registrar:
- ✅ **Versión de tarifa** (`tariff_version_id`)
- ✅ **Hash de tarifa** (`tariff_hash`)
- ✅ **Hash de especificaciones** (`product_spec_hash`)

**Propósito:** Defender cotización ante disputa contractual años después.

### **Ejemplo de Log de Cotización**

```json
{
  "auditId": "AUDIT-1703001234567-xyz789",
  "eventType": "QUOTE_CREATED_AUDIT",
  "timestamp": "2025-12-19T10:00:00.000Z",
  "actor": {
    "userId": 123,
    "userName": "juan.perez",
    "userEmail": "juan.perez@empresa.com",
    "userRole": "sales_manager",
    "ipAddress": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "sessionId": "sess_abc123"
  },
  "target": {
    "resourceType": "quote",
    "resourceId": 12345,
    "resourceName": "COT-2025-12345"
  },
  "quote": {
    "id": 12345,
    "number": "COT-2025-12345",
    "tariffVersionId": 3,
    "tariffHash": "a1b2c3d4e5f67890abcdef1234567890",
    "productSpecHash": "f1e2d3c4b5a69780fedcba0987654321"
  },
  "immutable": {
    "hash": "1234567890abcdef...",
    "previousHash": "fedcba0987654321..."
  },
  "compliance": {
    "retentionYears": 10,
    "regulatoryFramework": ["CONTRACTUAL", "FINANCIAL_AUDIT"],
    "isContractuallyRelevant": true
  },
  "contractualDefense": {
    "canDefendDispute": true,
    "tariffVersionVerifiable": true,
    "productSpecVerifiable": true,
    "legalNote": "Este registro puede ser usado para defender la cotización ante disputas contractuales"
  }
}
```

---

## 📊 **Políticas de Retención**

### **Tabla de Retención por Tipo de Evento**

| Tipo de Evento | Retención | Marco Regulatorio | Contractual |
|----------------|-----------|-------------------|-------------|
| **Autenticación** | 3 años | SOC2, ISO27001 | ❌ |
| **Usuarios/Roles** | 7 años | GDPR, SOC2 | ❌ |
| **Tarifas** | 10 años | CONTRACTUAL, FINANCIAL_AUDIT | ✅ |
| **Cotizaciones** | 10 años | CONTRACTUAL, FINANCIAL_AUDIT | ✅ |
| **ERP Credentials** | 7 años | SOC2, ISO27001 | ❌ |
| **Políticas de Auditoría** | 10 años | SOC2, AUDIT_TRAIL | ✅ |

### **Configuración de ILM para Auditoría**

```json
{
  "policy": "audit-logs-retention",
  "phases": {
    "hot": {
      "min_age": "0ms",
      "actions": {
        "rollover": {
          "max_size": "50GB",
          "max_age": "30d"
        },
        "set_priority": {
          "priority": 100
        },
        "readonly": {}
      }
    },
    "warm": {
      "min_age": "90d",
      "actions": {
        "allocate": {
          "number_of_replicas": 2
        },
        "forcemerge": {
          "max_num_segments": 1
        },
        "readonly": {},
        "set_priority": {
          "priority": 50
        }
      }
    },
    "cold": {
      "min_age": "1y",
      "actions": {
        "allocate": {
          "number_of_replicas": 1
        },
        "freeze": {},
        "readonly": {},
        "set_priority": {
          "priority": 0
        }
      }
    },
    "delete": {
      "min_age": "10y",
      "actions": {
        "delete": {}
      }
    }
  }
}
```

**Características:**
- ✅ **Hot (0-90d)**: Búsqueda rápida, SSD, read-only
- ✅ **Warm (90d-1y)**: 2 réplicas, comprimido, read-only
- ✅ **Cold (1y-10y)**: 1 réplica, frozen, read-only
- ✅ **Delete (>10y)**: Eliminación automática

---

## 💻 **Ejemplos de Uso**

### **1. Auditar Inicio de Sesión**

```typescript
import { auditLogger } from '../common/audit/audit-logger';

@Injectable()
export class AuthService {
    async login(username: string, password: string, req: Request): Promise<any> {
        try {
            const user = await this.validateCredentials(username, password);
            
            // Log de éxito
            auditLogger.logLoginSuccess(
                user.id,
                user.name,
                user.email,
                user.role,
                req.ip,
                req.headers['user-agent'],
                req.session.id
            );
            
            return { token: this.generateToken(user) };
            
        } catch (error) {
            // Log de fallo
            auditLogger.logLoginFailure(
                username,
                req.ip,
                req.headers['user-agent'],
                error.message
            );
            
            throw error;
        }
    }
}
```

### **2. Auditar Cambio de Tarifa**

```typescript
import { auditLogger } from '../common/audit/audit-logger';

@Injectable()
export class TariffService {
    async updateTariff(
        tariffId: number,
        updates: any,
        actor: any
    ): Promise<any> {
        const oldTariff = await this.tariffRepository.findOne(tariffId);
        const newTariff = { ...oldTariff, ...updates };
        
        // Calcular hashes
        const tariffHash = auditLogger.calculateTariffHash(newTariff);
        const productSpecHash = auditLogger.calculateProductSpecHash(newTariff.productSpec);
        
        // Guardar tarifa
        const savedTariff = await this.tariffRepository.save(newTariff);
        
        // Auditar cambio
        auditLogger.logTariffChange(
            actor,
            {
                tariffVersionId: savedTariff.id,
                tariffName: savedTariff.name,
                tariffHash,
                productSpecHash,
                effectiveDate: savedTariff.effectiveDate,
                expirationDate: savedTariff.expirationDate,
                changes: this.calculateChanges(oldTariff, newTariff),
                approval: {
                    approvedBy: actor.userName,
                    approvalDate: new Date(),
                    approvalTicket: 'CHG-12345',
                },
            },
            'TARIFF_UPDATED'
        );
        
        return savedTariff;
    }
}
```

### **3. Auditar Creación de Cotización**

```typescript
import { auditLogger } from '../common/audit/audit-logger';

@Injectable()
export class QuotationService {
    async createQuote(data: any, actor: any): Promise<any> {
        // Obtener tarifa actual
        const tariff = await this.tariffService.getActiveTariff();
        const tariffHash = auditLogger.calculateTariffHash(tariff);
        const productSpecHash = auditLogger.calculateProductSpecHash(tariff.productSpec);
        
        // Crear cotización
        const quote = await this.quoteRepository.save({
            ...data,
            tariffVersionId: tariff.id,
            tariffHash,
            productSpecHash,
        });
        
        // Auditar creación
        auditLogger.logQuoteAudit(
            quote.id,
            quote.numero_cotizacion,
            tariff.id,
            tariffHash,
            productSpecHash,
            actor,
            'QUOTE_CREATED_AUDIT'
        );
        
        return quote;
    }
}
```

### **4. Auditar Cambio de Rol**

```typescript
import { auditLogger } from '../common/audit/audit-logger';

@Injectable()
export class UserService {
    async changeUserRole(
        userId: number,
        newRole: string,
        reason: string,
        actor: any
    ): Promise<any> {
        const user = await this.userRepository.findOne(userId);
        const oldRole = user.role;
        
        user.role = newRole;
        await this.userRepository.save(user);
        
        // Auditar cambio
        auditLogger.logRoleChanged(
            actor,
            { id: user.id, name: user.name },
            oldRole,
            newRole,
            reason
        );
        
        return user;
    }
}
```

---

## 🔍 **Verificación de Integridad**

### **Script de Verificación de Cadena de Hashes**

```typescript
async function verifyAuditChain(startDate: Date, endDate: Date): Promise<boolean> {
    const auditLogs = await fetchAuditLogs(startDate, endDate);
    
    for (let i = 1; i < auditLogs.length; i++) {
        const currentLog = auditLogs[i];
        const previousLog = auditLogs[i - 1];
        
        // Verificar que el previousHash coincide
        if (currentLog.immutable.previousHash !== previousLog.immutable.hash) {
            console.error(`Cadena rota en ${currentLog.auditId}`);
            return false;
        }
        
        // Verificar hash del evento actual
        const calculatedHash = calculateEventHash(currentLog);
        if (calculatedHash !== currentLog.immutable.hash) {
            console.error(`Hash manipulado en ${currentLog.auditId}`);
            return false;
        }
    }
    
    console.log('✅ Cadena de auditoría íntegra');
    return true;
}
```

---

## 📊 **Dashboard de Auditoría en Kibana**

### **Visualización 1: Eventos de Auditoría por Tipo**

```json
{
  "title": "Eventos de Auditoría por Tipo",
  "type": "pie",
  "query": "eventType: AUDIT_*",
  "aggregation": {
    "field": "eventType.keyword"
  }
}
```

### **Visualización 2: Timeline de Cambios Críticos**

```json
{
  "title": "Timeline de Cambios Críticos",
  "type": "timeline",
  "query": "compliance.isContractuallyRelevant: true",
  "fields": ["eventType", "actor.userName", "target.resourceName"]
}
```

### **Visualización 3: Intentos de Acceso Fallidos**

```json
{
  "title": "Intentos de Acceso Fallidos",
  "type": "bar",
  "query": "eventType: LOGIN_FAILURE",
  "aggregation": {
    "field": "actor.ipAddress.keyword"
  }
}
```

---

## 🎯 **Beneficios**

✅ **Inmutabilidad**: Hash encadenado previene manipulación  
✅ **Defensa Contractual**: Hashes de tarifa y producto para disputas  
✅ **Cumplimiento**: GDPR, SOC2, ISO27001, CONTRACTUAL  
✅ **Retención Extendida**: 10 años para eventos críticos  
✅ **Meta-Auditoría**: Cambios en políticas de auditoría son auditados  
✅ **Trazabilidad Completa**: Quién, qué, cuándo, por qué  

---

**Los logs de auditoría inmutables son la línea de defensa final para cumplimiento contractual y seguridad interna en transacciones B2B de alto valor.** 🚀
