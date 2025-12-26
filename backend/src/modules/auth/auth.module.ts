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

        // SEGURIDAD: Validar que existe un secret configurado
        if (!secret || secret.length < 32) {
          console.error('🚨 CRITICAL SECURITY WARNING: JWT_SECRET no configurado o muy corto');
          console.error('🚨 Usando fallback temporal - CAMBIAR INMEDIATAMENTE en producción');
          console.error('🚨 Generar secret seguro: node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"');
        }

        return {
          secret: secret || process.env.JWT_SECRET || 'FALLBACK_INSECURE_KEY_CHANGE_IMMEDIATELY_' + Date.now(),
          signOptions: {
            expiresIn: configService.get<string>('JWT_EXPIRATION') || '8h', // Reducido de 1d a 8h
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
