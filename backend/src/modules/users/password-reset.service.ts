import { Injectable, BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import { PasswordValidationService } from './password-validation.service';

@Injectable()
export class PasswordResetService {
    // Token expira en 1 hora
    private readonly TOKEN_EXPIRATION_HOURS = 1;

    // Máximo de intentos fallidos antes de bloquear
    private readonly MAX_FAILED_ATTEMPTS = 5;

    // Tiempo de bloqueo en minutos
    private readonly LOCKOUT_DURATION_MINUTES = 30;

    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
        private readonly passwordValidationService: PasswordValidationService,
    ) { }

    /**
     * Genera un token de reset de contraseña
     */
    async generateResetToken(email: string): Promise<{ token: string; expiresAt: Date }> {
        const user = await this.usersRepository.findOne({ where: { email: email.toLowerCase().trim() } });

        if (!user) {
            // Por seguridad, no revelamos si el email existe o no
            throw new NotFoundException('Si el email existe, recibirás un correo con instrucciones');
        }

        // Verificar si el usuario está bloqueado
        if (user.bloqueadoHasta && user.bloqueadoHasta > new Date()) {
            const minutosRestantes = Math.ceil((user.bloqueadoHasta.getTime() - Date.now()) / 60000);
            throw new BadRequestException(
                `Cuenta temporalmente bloqueada. Intenta nuevamente en ${minutosRestantes} minutos`
            );
        }

        // Generar token seguro
        const token = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        // Calcular expiración
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + this.TOKEN_EXPIRATION_HOURS);

        // Guardar token hasheado en la base de datos
        user.passwordResetToken = hashedToken;
        user.passwordResetExpires = expiresAt;

        await this.usersRepository.save(user);

        return { token, expiresAt }; // Retornamos el token sin hashear para enviarlo por email
    }

    /**
     * Valida un token de reset
     */
    async validateResetToken(token: string): Promise<User> {
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await this.usersRepository.findOne({
            where: {
                passwordResetToken: hashedToken,
            },
        });

        if (!user) {
            throw new BadRequestException('Token inválido o expirado');
        }

        // Verificar expiración
        if (!user.passwordResetExpires || user.passwordResetExpires < new Date()) {
            throw new BadRequestException('Token expirado. Solicita un nuevo enlace de restablecimiento');
        }

        return user;
    }

    /**
     * Resetea la contraseña usando un token
     */
    async resetPasswordWithToken(token: string, newPassword: string): Promise<void> {
        // Validar token
        const user = await this.validateResetToken(token);

        // Validar nueva contraseña
        this.passwordValidationService.validateOrThrow(newPassword);

        // Verificar que no sea similar a la anterior (si existe historial)
        if (user.password) {
            const isSamePassword = bcrypt.compareSync(newPassword, user.password);
            if (isSamePassword) {
                throw new BadRequestException('La nueva contraseña no puede ser igual a la anterior');
            }
        }

        // Hashear nueva contraseña
        const hashedPassword = bcrypt.hashSync(newPassword, bcrypt.genSaltSync(10));

        // Actualizar usuario
        user.password = hashedPassword;
        user.passwordResetToken = null;
        user.passwordResetExpires = null;
        user.debeCambiarPassword = false;
        user.esPasswordTemporal = false;
        user.ultimoCambioPassword = new Date();
        user.intentosFallidos = 0;
        user.bloqueadoHasta = null;

        await this.usersRepository.save(user);
    }

    /**
     * Genera y asigna una contraseña temporal (para admin)
     */
    async generateTemporaryPassword(userId: number): Promise<string> {
        const user = await this.usersRepository.findOne({ where: { id: userId } });

        if (!user) {
            throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
        }

        // Generar contraseña temporal
        const temporaryPassword = this.passwordValidationService.generateTemporaryPassword();
        const hashedPassword = bcrypt.hashSync(temporaryPassword, bcrypt.genSaltSync(10));

        // Actualizar usuario
        user.password = hashedPassword;
        user.esPasswordTemporal = true;
        user.debeCambiarPassword = true;
        user.ultimoCambioPassword = new Date();
        user.intentosFallidos = 0;
        user.bloqueadoHasta = null;

        await this.usersRepository.save(user);

        return temporaryPassword; // Retornar para que el admin pueda comunicarla
    }

    /**
     * Cambio de contraseña por el propio usuario
     */
    async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
        const user = await this.usersRepository.findOne({ where: { id: userId } });

        if (!user) {
            throw new NotFoundException('Usuario no encontrado');
        }

        // Verificar contraseña actual
        const isValid = bcrypt.compareSync(currentPassword, user.password);
        if (!isValid) {
            throw new UnauthorizedException('Contraseña actual incorrecta');
        }

        // Validar nueva contraseña
        this.passwordValidationService.validateOrThrow(newPassword);

        // Verificar que no sea igual a la anterior
        const isSamePassword = bcrypt.compareSync(newPassword, user.password);
        if (isSamePassword) {
            throw new BadRequestException('La nueva contraseña debe ser diferente a la actual');
        }

        // Hashear nueva contraseña
        const hashedPassword = bcrypt.hashSync(newPassword, bcrypt.genSaltSync(10));

        // Actualizar usuario
        user.password = hashedPassword;
        user.debeCambiarPassword = false;
        user.esPasswordTemporal = false;
        user.ultimoCambioPassword = new Date();

        await this.usersRepository.save(user);
    }

    /**
     * Registra un intento fallido de login
     */
    async registerFailedAttempt(userId: number): Promise<void> {
        const user = await this.usersRepository.findOne({ where: { id: userId } });

        if (!user) return;

        user.intentosFallidos = (user.intentosFallidos || 0) + 1;

        // Si alcanza el máximo, bloquear la cuenta
        if (user.intentosFallidos >= this.MAX_FAILED_ATTEMPTS) {
            const lockoutUntil = new Date();
            lockoutUntil.setMinutes(lockoutUntil.getMinutes() + this.LOCKOUT_DURATION_MINUTES);
            user.bloqueadoHasta = lockoutUntil;
        }

        await this.usersRepository.save(user);
    }

    /**
     * Resetea los intentos fallidos (después de login exitoso)
     */
    async resetFailedAttempts(userId: number): Promise<void> {
        await this.usersRepository.update(userId, {
            intentosFallidos: 0,
            bloqueadoHasta: null,
        });
    }

    /**
     * Verifica si un usuario está bloqueado
     */
    async isUserLocked(userId: number): Promise<boolean> {
        const user = await this.usersRepository.findOne({ where: { id: userId } });

        if (!user) return false;

        if (user.bloqueadoHasta && user.bloqueadoHasta > new Date()) {
            return true;
        }

        // Si el bloqueo ya expiró, limpiarlo
        if (user.bloqueadoHasta && user.bloqueadoHasta <= new Date()) {
            user.bloqueadoHasta = null;
            user.intentosFallidos = 0;
            await this.usersRepository.save(user);
        }

        return false;
    }

    /**
     * Fuerza cambio de contraseña en el próximo login
     */
    async forcePasswordChange(userId: number): Promise<void> {
        await this.usersRepository.update(userId, {
            debeCambiarPassword: true,
        });
    }

    /**
     * Verifica si el usuario debe cambiar su contraseña
     */
    async mustChangePassword(userId: number): Promise<boolean> {
        const user = await this.usersRepository.findOne({ where: { id: userId } });
        return user?.debeCambiarPassword || user?.esPasswordTemporal || false;
    }

    /**
     * Limpia tokens expirados (tarea de mantenimiento)
     */
    async cleanExpiredTokens(): Promise<number> {
        const result = await this.usersRepository
            .createQueryBuilder()
            .update(User)
            .set({
                passwordResetToken: null,
                passwordResetExpires: null,
            })
            .where('password_reset_expires < :now', { now: new Date() })
            .execute();

        return result.affected || 0;
    }
}
