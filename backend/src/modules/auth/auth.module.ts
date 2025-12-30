import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    UsersModule,
    NotificationsModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        const isProduction = configService.get<string>('NODE_ENV') === 'production';

        // 🔒 SEGURIDAD: Validar solo en producción para evitar alertas molestas en desarrollo
        if (isProduction && (!secret || secret.length < 32)) {
          throw new Error('🚨 CRITICAL: JWT_SECRET must be configured in production with at least 32 characters');
        }

        // Fallback seguro para desarrollo
        const fallbackSecret = 'a7f8e9d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4';

        return {
          secret: secret || fallbackSecret,
          signOptions: {
            expiresIn: configService.get<string>('JWT_EXPIRATION') || '8h',
            issuer: 'cotizaciones-gruas-api',
            audience: 'cotizaciones-gruas-app'
          }
        };
      },
      inject: [ConfigService]
    })
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtStrategy, PassportModule]
})
export class AuthModule { }
