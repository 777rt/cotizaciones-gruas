import { Injectable, BadRequestException } from '@nestjs/common';

export interface PasswordValidationResult {
    isValid: boolean;
    errors: string[];
    strength: 'weak' | 'medium' | 'strong' | 'very_strong';
    score: number;
}

@Injectable()
export class PasswordValidationService {
    // Configuración de políticas de contraseña
    private readonly MIN_LENGTH = 8;
    private readonly MAX_LENGTH = 128;
    private readonly REQUIRE_UPPERCASE = true;
    private readonly REQUIRE_LOWERCASE = true;
    private readonly REQUIRE_NUMBERS = true;
    private readonly REQUIRE_SPECIAL_CHARS = true;
    private readonly MIN_STRENGTH_SCORE = 3; // 0-5

    /**
     * Valida una contraseña según las políticas de seguridad
     */
    validate(password: string): PasswordValidationResult {
        const errors: string[] = [];
        let score = 0;

        // Validar longitud mínima
        if (!password || password.length < this.MIN_LENGTH) {
            errors.push(`La contraseña debe tener al menos ${this.MIN_LENGTH} caracteres`);
        } else {
            score++;
        }

        // Validar longitud máxima
        if (password && password.length > this.MAX_LENGTH) {
            errors.push(`La contraseña no puede exceder ${this.MAX_LENGTH} caracteres`);
        }

        // Validar mayúsculas
        if (this.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra mayúscula');
        } else if (/[A-Z]/.test(password)) {
            score++;
        }

        // Validar minúsculas
        if (this.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra minúscula');
        } else if (/[a-z]/.test(password)) {
            score++;
        }

        // Validar números
        if (this.REQUIRE_NUMBERS && !/[0-9]/.test(password)) {
            errors.push('La contraseña debe contener al menos un número');
        } else if (/[0-9]/.test(password)) {
            score++;
        }

        // Validar caracteres especiales
        if (this.REQUIRE_SPECIAL_CHARS && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push('La contraseña debe contener al menos un carácter especial (!@#$%^&*...)');
        } else if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            score++;
        }

        // Validar patrones comunes débiles
        const weakPatterns = [
            /^123456/,
            /^password/i,
            /^qwerty/i,
            /^admin/i,
            /^letmein/i,
            /^welcome/i,
            /^monkey/i,
            /^dragon/i,
            /^master/i,
            /^sunshine/i,
            /^princess/i,
            /^football/i,
            /^baseball/i,
            /^abc123/i,
            /^111111/,
            /^000000/,
        ];

        for (const pattern of weakPatterns) {
            if (pattern.test(password)) {
                errors.push('La contraseña contiene un patrón común y débil');
                score = Math.max(0, score - 2);
                break;
            }
        }

        // Validar secuencias repetitivas
        if (/(.)\1{2,}/.test(password)) {
            errors.push('La contraseña no debe contener caracteres repetidos consecutivamente');
            score = Math.max(0, score - 1);
        }

        // Bonus por longitud extra
        if (password && password.length >= 12) {
            score++;
        }

        // Determinar fortaleza
        let strength: 'weak' | 'medium' | 'strong' | 'very_strong';
        if (score <= 1) {
            strength = 'weak';
        } else if (score <= 3) {
            strength = 'medium';
        } else if (score <= 4) {
            strength = 'strong';
        } else {
            strength = 'very_strong';
        }

        return {
            isValid: errors.length === 0 && score >= this.MIN_STRENGTH_SCORE,
            errors,
            strength,
            score,
        };
    }

    /**
     * Valida y lanza excepción si la contraseña no cumple
     */
    validateOrThrow(password: string): void {
        const result = this.validate(password);
        if (!result.isValid) {
            throw new BadRequestException({
                message: 'La contraseña no cumple con los requisitos de seguridad',
                errors: result.errors,
                strength: result.strength,
            });
        }
    }

    /**
     * Genera una contraseña temporal segura
     */
    generateTemporaryPassword(): string {
        const length = 12;
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const numbers = '0123456789';
        const special = '!@#$%^&*';

        const allChars = uppercase + lowercase + numbers + special;

        let password = '';

        // Asegurar al menos un carácter de cada tipo
        password += uppercase[Math.floor(Math.random() * uppercase.length)];
        password += lowercase[Math.floor(Math.random() * lowercase.length)];
        password += numbers[Math.floor(Math.random() * numbers.length)];
        password += special[Math.floor(Math.random() * special.length)];

        // Rellenar el resto
        for (let i = password.length; i < length; i++) {
            password += allChars[Math.floor(Math.random() * allChars.length)];
        }

        // Mezclar los caracteres
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }

    /**
     * Verifica si dos contraseñas son similares
     */
    areSimilar(password1: string, password2: string): boolean {
        if (!password1 || !password2) return false;

        const normalized1 = password1.toLowerCase();
        const normalized2 = password2.toLowerCase();

        // Verificar si son idénticas (case insensitive)
        if (normalized1 === normalized2) return true;

        // Verificar similitud de Levenshtein (distancia de edición)
        const distance = this.levenshteinDistance(normalized1, normalized2);
        const maxLength = Math.max(password1.length, password2.length);
        const similarity = 1 - (distance / maxLength);

        // Si la similitud es mayor al 70%, considerarlas similares
        return similarity > 0.7;
    }

    /**
     * Calcula la distancia de Levenshtein entre dos strings
     */
    private levenshteinDistance(str1: string, str2: string): number {
        const matrix: number[][] = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    }

    /**
     * Obtiene las políticas de contraseña configuradas
     */
    getPasswordPolicies() {
        return {
            minLength: this.MIN_LENGTH,
            maxLength: this.MAX_LENGTH,
            requireUppercase: this.REQUIRE_UPPERCASE,
            requireLowercase: this.REQUIRE_LOWERCASE,
            requireNumbers: this.REQUIRE_NUMBERS,
            requireSpecialChars: this.REQUIRE_SPECIAL_CHARS,
            minStrengthScore: this.MIN_STRENGTH_SCORE,
            description: [
                `Mínimo ${this.MIN_LENGTH} caracteres`,
                'Al menos una letra mayúscula',
                'Al menos una letra minúscula',
                'Al menos un número',
                'Al menos un carácter especial (!@#$%^&*...)',
                'No usar contraseñas comunes o patrones débiles',
            ],
        };
    }
}
