import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

/**
 * Servicio de cifrado AES-256-GCM para datos sensibles
 * OWASP ASVS V6.2.1: Cifrado de datos en reposo
 * OWASP ASVS V6.2.2: Uso de algoritmos aprobados (AES-256)
 */
@Injectable()
export class EncryptionService {
    private readonly ALGORITHM = 'aes-256-gcm';
    private readonly KEY_LENGTH = 32; // 256 bits
    private readonly IV_LENGTH = 16; // 128 bits
    private readonly AUTH_TAG_LENGTH = 16;
    private readonly SALT_LENGTH = 64;

    // Claves rotables (se pueden cambiar sin perder datos antiguos)
    private keys: Map<string, Buffer> = new Map();
    private currentKeyId: string;

    constructor() {
        this.initializeKeys();
    }

    private initializeKeys(): void {
        // Clave principal desde variable de entorno
        const masterKey = process.env.ENCRYPTION_MASTER_KEY;

        if (!masterKey || masterKey.length < 64) {
            console.error('🚨 CRITICAL: ENCRYPTION_MASTER_KEY no configurado o muy corto');
            console.error('🚨 Generar: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
            // Usar clave temporal solo en desarrollo
            if (process.env.NODE_ENV === 'production') {
                throw new Error('ENCRYPTION_MASTER_KEY must be configured in production');
            }
        }

        // Derivar clave actual
        const keyId = process.env.ENCRYPTION_KEY_ID || 'key_v1';
        const derivedKey = this.deriveKey(masterKey || 'INSECURE_FALLBACK_KEY', keyId);

        this.keys.set(keyId, derivedKey);
        this.currentKeyId = keyId;

        // Cargar claves antiguas para desencriptar datos históricos
        const oldKeyIds = (process.env.ENCRYPTION_OLD_KEY_IDS || '').split(',').filter(Boolean);
        oldKeyIds.forEach(oldKeyId => {
            const oldKey = this.deriveKey(masterKey || 'INSECURE_FALLBACK_KEY', oldKeyId);
            this.keys.set(oldKeyId, oldKey);
        });
    }

    /**
     * Deriva una clave usando PBKDF2
     */
    private deriveKey(masterKey: string, keyId: string): Buffer {
        const salt = crypto.createHash('sha256').update(keyId).digest();
        return crypto.pbkdf2Sync(masterKey, salt, 100000, this.KEY_LENGTH, 'sha256');
    }

    /**
     * Cifra datos sensibles con AES-256-GCM
     * Retorna: keyId:iv:authTag:encryptedData (todo en base64)
     */
    encrypt(plaintext: string): string {
        if (!plaintext) return plaintext;

        try {
            const key = this.keys.get(this.currentKeyId);
            if (!key) throw new Error('Encryption key not found');

            // Generar IV aleatorio
            const iv = crypto.randomBytes(this.IV_LENGTH);

            // Crear cipher
            const cipher = crypto.createCipheriv(this.ALGORITHM, key, iv);

            // Cifrar
            let encrypted = cipher.update(plaintext, 'utf8', 'base64');
            encrypted += cipher.final('base64');

            // Obtener auth tag
            const authTag = cipher.getAuthTag();

            // Formato: keyId:iv:authTag:data
            const result = [
                this.currentKeyId,
                iv.toString('base64'),
                authTag.toString('base64'),
                encrypted
            ].join(':');

            return result;
        } catch (error) {
            console.error('Encryption error:', error);
            throw new Error('Failed to encrypt data');
        }
    }

    /**
     * Descifra datos cifrados con AES-256-GCM
     */
    decrypt(ciphertext: string): string {
        if (!ciphertext || !ciphertext.includes(':')) return ciphertext;

        try {
            // Parsear formato: keyId:iv:authTag:data
            const parts = ciphertext.split(':');
            if (parts.length !== 4) {
                throw new Error('Invalid ciphertext format');
            }

            const [keyId, ivBase64, authTagBase64, encrypted] = parts;

            // Obtener clave (puede ser antigua si es dato histórico)
            const key = this.keys.get(keyId);
            if (!key) {
                throw new Error(`Decryption key ${keyId} not found`);
            }

            const iv = Buffer.from(ivBase64, 'base64');
            const authTag = Buffer.from(authTagBase64, 'base64');

            // Crear decipher
            const decipher = crypto.createDecipheriv(this.ALGORITHM, key, iv);
            decipher.setAuthTag(authTag);

            // Descifrar
            let decrypted = decipher.update(encrypted, 'base64', 'utf8');
            decrypted += decipher.final('utf8');

            return decrypted;
        } catch (error) {
            console.error('Decryption error:', error);
            throw new Error('Failed to decrypt data');
        }
    }

    /**
     * Hash irreversible para datos que no necesitan descifrarse (ej: búsquedas)
     */
    hash(data: string): string {
        return crypto.createHash('sha256').update(data).digest('hex');
    }

    /**
     * Genera un token seguro aleatorio
     */
    generateSecureToken(length: number = 32): string {
        return crypto.randomBytes(length).toString('hex');
    }

    /**
     * Rota la clave de cifrado (para datos nuevos)
     * Los datos antiguos siguen siendo descifrables con claves antiguas
     */
    rotateKey(newKeyId: string): void {
        const masterKey = process.env.ENCRYPTION_MASTER_KEY;
        if (!masterKey) {
            throw new Error('Cannot rotate key without master key');
        }

        const newKey = this.deriveKey(masterKey, newKeyId);
        this.keys.set(newKeyId, newKey);

        // Agregar clave actual a las antiguas
        const oldKeyIds = process.env.ENCRYPTION_OLD_KEY_IDS || '';
        process.env.ENCRYPTION_OLD_KEY_IDS = oldKeyIds
            ? `${oldKeyIds},${this.currentKeyId}`
            : this.currentKeyId;

        // Actualizar clave actual
        this.currentKeyId = newKeyId;
        process.env.ENCRYPTION_KEY_ID = newKeyId;

        console.log(`✅ Encryption key rotated to ${newKeyId}`);
    }

    /**
     * Verifica la integridad de datos cifrados
     */
    verify(ciphertext: string): boolean {
        try {
            this.decrypt(ciphertext);
            return true;
        } catch {
            return false;
        }
    }
}
