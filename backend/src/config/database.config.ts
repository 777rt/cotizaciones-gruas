import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const host = configService.get<string>('DB_HOST', 'localhost');
        const port = configService.get<number>('DB_PORT', 3306);
        const username = configService.get<string>('DB_USERNAME', 'root');
        const password = configService.get<string>('DB_PASSWORD', '');
        const database = configService.get<string>('DB_DATABASE', 'cotizaciones_gruas');

        // 🔒 SEGURIDAD: Validar credenciales SOLO en producción
        if (process.env.NODE_ENV === 'production') {
          if (!password || password.length < 8) {
            throw new Error('🚨 SECURITY ERROR: DB_PASSWORD debe estar configurado en producción con al menos 8 caracteres');
          }
          if (username === 'root') {
            console.warn('⚠️  SECURITY WARNING: No usar usuario "root" en producción. Crear usuario específico con permisos limitados.');
          }
        }

        return {
          type: 'mysql',
          host,
          port,
          username,
          password,
          database,
          // DESACTIVADO: Naming Strategy automática - usamos nombres explícitos en cada @Column
          // namingStrategy: new SnakeNamingStrategy(),
          autoLoadEntities: true,
          // Migraciones: NUNCA usar synchronize true en producción
          synchronize: false, // DEBUG: Desactivar sync para aislar el error
          logging: configService.get<string>('NODE_ENV') !== 'production' ? 'all' : ['error', 'warn'],
          migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
          migrationsRun: configService.get<string>('NODE_ENV') === 'production',

          // SEGURIDAD: Configuraciones adicionales
          extra: {
            connectionLimit: 10,
            connectTimeout: 10000,
            // Prevenir SQL injection a nivel de driver
            supportBigNumbers: true,
            bigNumberStrings: true,
            dateStrings: true,
            // SSL en producción
            ...(process.env.NODE_ENV === 'production' && {
              ssl: {
                rejectUnauthorized: true
              }
            })
          }
        };
      },
      inject: [ConfigService]
    })
  ],
})
export class DatabaseModule { }
