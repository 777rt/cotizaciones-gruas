import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

/**
 * Servicio de Reseteo de Contraseñas
 * 
 * Maneja el flujo de recuperación de contraseña:
 * 1. Generar token de reseteo
 * 2. Enviar email con link de recuperación
 * 3. Validar token
 * 4. Actualizar contraseña
 */
@Injectable()
export class PasswordResetService {
    // En producción, estos tokens deberían almacenarse en Redis o DB
    private resetTokens = new Map<string, { userId: number; expiresAt: Date }>();

    constructor(private readonly usersRepository: UsersRepository) { }

    /**
     * Genera un token de reseteo de contraseña
     * 
     * @param email Email del usuario
     * @returns Token de reseteo
     * @throws NotFoundException si el email no existe
     */
    async generateResetToken(email: string): Promise<string> {
        const user = await this.usersRepository.findByEmail(email);
        if (!user) {
            throw new NotFoundException('No existe un usuario con ese email');
        }

        // Generar token seguro
        const token = crypto.randomBytes(32).toString('hex');

        // Almacenar token con expiración de 1 hora
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1);

        this.resetTokens.set(token, {
            userId: user.id,
            expiresAt,
        });

        // TODO: Enviar email con el token
        // await this.emailService.sendPasswordResetEmail(user.email, token);

        return token;
    }

    /**
     * Valida un token de reseteo
     * 
     * @param token Token a validar
     * @returns true si el token es válido
     */
    validateResetToken(token: string): boolean {
        const tokenData = this.resetTokens.get(token);
        if (!tokenData) {
            return false;
        }

        // Verificar expiración
        if (new Date() > tokenData.expiresAt) {
            this.resetTokens.delete(token);
            return false;
        }

        return true;
    }

    /**
     * Resetea la contraseña usando un token válido
     * 
     * @param token Token de reseteo
     * @param newPassword Nueva contraseña
     * @throws NotFoundException si el token es inválido o expiró
     */
    async resetPassword(token: string, newPassword: string): Promise<void> {
        const tokenData = this.resetTokens.get(token);
        if (!tokenData) {
            throw new NotFoundException('Token de reseteo inválido o expirado');
        }

        // Verificar expiración
        if (new Date() > tokenData.expiresAt) {
            this.resetTokens.delete(token);
            throw new NotFoundException('El token de reseteo ha expirado');
        }

        // Hash de nueva contraseña
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Actualizar contraseña
        await this.usersRepository.update(tokenData.userId, {
            password: hashedPassword,
        });

        // Eliminar token usado
        this.resetTokens.delete(token);
    }
}
