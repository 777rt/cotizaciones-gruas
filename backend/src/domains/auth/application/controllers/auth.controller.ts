import { Controller, Post, Body, Res, Req, UseGuards, HttpStatus, Get } from '@nestjs/common';
import { AuthService } from '../../domain/services/auth.service';
import { LoginDto } from '../dto/login.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response, Request } from 'express';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { Public } from '../../../../shared/common/decorators/public.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Public()
    @Post('login')
    @ApiOperation({ summary: 'Iniciar sesión de usuario' })
    @ApiResponse({ status: 200, description: 'Login exitoso', type: AuthResponseDto })
    async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) response: Response) {
        const { accessToken, refreshToken, user } = await this.authService.login(loginDto);

        // Configuración segura de la Cookie para el Refresh Token
        response.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Solo HTTPS en prod
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
        });

        return { accessToken, user };
    }

    @Public()
    @Post('refresh')
    @ApiOperation({ summary: 'Refrescar Access Token' })
    async refresh(@Req() request: Request) {
        const refreshToken = request.cookies['refresh_token'];
        if (!refreshToken) {
            throw new Error('No refresh token provided');
        }
        return this.authService.refresh(refreshToken);
    }

    @Post('logout')
    @ApiOperation({ summary: 'Cerrar sesión' })
    async logout(@Res({ passthrough: true }) response: Response) {
        response.clearCookie('refresh_token');
        return { message: 'Sesión cerrada exitosamente' };
    }
}
