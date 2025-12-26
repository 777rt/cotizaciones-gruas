import { Injectable, BadRequestException } from '@nestjs/common';

/**
 * Servicio de Validación de Contraseñas
 * 
 * Implementa reglas de seguridad para contraseñas:
 * - Mínimo 8 caracteres
 * - Al menos una mayúscula
 * - Al menos una minúscula
 * - Al menos un número
 * - Opcionalmente caracteres especiales
 */
@Injectable()
export class PasswordValidationService {
    private readonly MIN_LENGTH = 8;
    private readonly MAX_LENGTH = 128;

    /**
     * Valida que una contraseña cumpla con los requisitos de seguridad
     * 
     * @param password Contraseña a validar
     * @throws BadRequestException si la contraseña no cumple los requisitos
     */
    validate(password: string): void {
        const errors: string[] = [];

        // Longitud
        if (password.length < this.MIN_LENGTH) {
            errors.push(`La contraseña debe tener al menos ${this.MIN_LENGTH} caracteres`);
        }

        if (password.length > this.MAX_LENGTH) {
            errors.push(`La contraseña no puede exceder ${this.MAX_LENGTH} caracteres`);
        }

        // Mayúscula
        if (!/[A-Z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra mayúscula');
        }

        // Minúscula
        if (!/[a-z]/.test(password)) {
            errors.push('La contraseña debe contener al menos una letra minúscula');
        }

        // Número
        if (!/\d/.test(password)) {
            errors.push('La contraseña debe contener al menos un número');
        }

        // Contraseñas comunes (lista básica)
        const commonPasswords = [
            'password',
            '12345678',
            'qwerty123',
            'admin123',
            'password123',
        ];

        if (commonPasswords.includes(password.toLowerCase())) {
            errors.push('La contraseña es demasiado común, por favor elige una más segura');
        }

        if (errors.length > 0) {
            throw new BadRequestException({
                message: 'La contraseña no cumple con los requisitos de seguridad',
                errors,
            });
        }
    }

    /**
     * Calcula la fortaleza de una contraseña (0-100)
     * 
     * @param password Contraseña a evaluar
     * @returns Puntuación de fortaleza (0-100)
     */
    calculateStrength(password: string): number {
        let strength = 0;

        // Longitud
        if (password.length >= 8) strength += 20;
        if (password.length >= 12) strength += 10;
        if (password.length >= 16) strength += 10;

        // Complejidad
        if (/[a-z]/.test(password)) strength += 15;
        if (/[A-Z]/.test(password)) strength += 15;
        if (/\d/.test(password)) strength += 15;
        if (/[@$!%*?&]/.test(password)) strength += 15;

        return Math.min(strength, 100);
    }
}
