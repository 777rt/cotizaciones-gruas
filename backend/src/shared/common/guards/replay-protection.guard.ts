import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RequestNonce } from '../entities/request-nonce.entity';

/**
 * Guard para prevenir Replay Attacks usando nonces
 * OWASP ASVS V4.2.2: Protección contra replay attacks
 */
@Injectable()
export class ReplayProtectionGuard implements CanActivate {
    // Ventana de tiempo válida para requests (5 minutos)
    private readonly TIMESTAMP_WINDOW = 5 * 60 * 1000;

    constructor(
        @InjectRepository(RequestNonce)
        private nonceRepository: Repository<RequestNonce>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();

        // Obtener nonce y timestamp del header
        const nonce = request.headers['x-request-nonce'];
        const timestamp = request.headers['x-request-timestamp'];
        const signature = request.headers['x-request-signature'];

        if (!nonce || !timestamp || !signature) {
            throw new UnauthorizedException('Missing replay protection headers');
        }

        // 1. Validar que el timestamp está dentro de la ventana permitida
        const requestTime = parseInt(timestamp, 10);
        const now = Date.now();
        const timeDiff = Math.abs(now - requestTime);

        if (timeDiff > this.TIMESTAMP_WINDOW) {
            throw new UnauthorizedException('Request timestamp expired');
        }

        // 2. Validar que el nonce no ha sido usado
        const existingNonce = await this.nonceRepository.findOne({
            where: { nonce }
        });

        if (existingNonce) {
            // 🚨 ATAQUE DETECTADO: Intento de replay
            console.error(`🚨 REPLAY ATTACK DETECTED: Nonce ${nonce} already used`);
            throw new UnauthorizedException('Request nonce already used (replay attack detected)');
        }

        // 3. Validar firma (HMAC del nonce + timestamp + body)
        const crypto = require('crypto');
        const fallbackSecret = '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b';
        const secret = process.env.REPLAY_PROTECTION_SECRET || fallbackSecret;
        const body = JSON.stringify(request.body);
        const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(`${nonce}${timestamp}${body}`)
            .digest('hex');

        if (signature !== expectedSignature) {
            throw new UnauthorizedException('Invalid request signature');
        }

        // 4. Guardar nonce para prevenir reuso
        const nonceEntity = this.nonceRepository.create({
            nonce,
            timestamp: new Date(requestTime),
            expiresAt: new Date(requestTime + this.TIMESTAMP_WINDOW),
            ipAddress: request.ip,
            userAgent: request.headers['user-agent']
        });

        await this.nonceRepository.save(nonceEntity);

        // 5. Limpiar nonces expirados (cada 100 requests)
        if (Math.random() < 0.01) {
            await this.cleanExpiredNonces();
        }

        return true;
    }

    private async cleanExpiredNonces(): Promise<void> {
        try {
            await this.nonceRepository
                .createQueryBuilder()
                .delete()
                .where('expiresAt < :now', { now: new Date() })
                .execute();
        } catch (error) {
            console.error('Error cleaning expired nonces:', error);
        }
    }
}
