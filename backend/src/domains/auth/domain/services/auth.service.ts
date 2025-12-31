import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../../../users/domain/services/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginDto } from '../../application/dto/login.dto';
import * as bcrypt from 'bcryptjs';
import { AuthResponseDto } from '../../application/dto/auth-response.dto';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) { }

    /**
     * Valida las credenciales de un usuario.
     * 
     * @param {string} email - Correo electrónico del usuario.
     * @param {string} pass - Contraseña en texto plano.
     * @returns {Promise<any | null>} El usuario sin contraseña si es válido, o null.
     */
    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findByEmail(email);
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    /**
     * Inicia sesión y genera tokens de acceso.
     * 
     * **Seguridad:**
     * - Incluye protección contra Timing Attacks en caso de usuario no encontrado.
     * - Genera Access Token (15m) y Refresh Token (7d).
     * - Hashea el Refresh Token antes de guardarlo en BD para prevenir robo de sesiones.
     * 
     * @param {LoginDto} loginDto - Objeto con email y password.
     * @returns {Promise<{ accessToken: string; refreshToken: string; user: any }>} Tokens y datos del usuario.
     * @throws {UnauthorizedException} Si las credenciales son inválidas.
     */
    async login(loginDto: LoginDto): Promise<{ accessToken: string; refreshToken: string; user: any }> {
        const user = await this.usersService.findByEmail(loginDto.email);

        if (!user) {
            // Mitigación de timing attack: simulamos verificación
            await bcrypt.compare(loginDto.password, '$2a$10$XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX');
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const isMatch = await bcrypt.compare(loginDto.password, user.password);

        if (!isMatch) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const payload: JwtPayload = { sub: user.id, email: user.email, rol: user.rol };

        const accessToken = this.jwtService.sign(payload, {
            secret: this.configService.get<string>('JWT_SECRET'),
            expiresIn: '15m',
        });

        const refreshToken = this.jwtService.sign(payload, {
            secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
            expiresIn: '7d',
        });

        // Hashing del refresh token antes de guardar en BD (Seguridad Enterprise)
        const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

        // Persistir el hash del refresh token
        await this.usersService.update(user.id, {
            currentHashedRefreshToken: refreshTokenHash,
        } as any); // Cast as any temporarunally needed until DTO/Interface is updated, but Entity has the field now.

        const { password, ...userWithoutPassword } = user;

        return {
            accessToken,
            refreshToken,
            user: userWithoutPassword,
        };
    }

    async refresh(refreshToken: string) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
            });

            const user = await this.usersService.findOne(payload.sub);

            // Aquí deberíamos validar que el refreshToken coincida con el hash guardado en BD

            const newPayload: JwtPayload = { sub: user.id, email: user.email, rol: user.rol };

            const accessToken = this.jwtService.sign(newPayload, {
                secret: this.configService.get<string>('JWT_SECRET'),
                expiresIn: '15m',
            });

            return { accessToken };
        } catch (e) {
            throw new UnauthorizedException('Refresh token inválido o expirado');
        }
    }
}
