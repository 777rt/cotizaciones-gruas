import { NestFactory } from '@nestjs/core';
import { ValidationPipe, BadRequestException, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import { GlobalExceptionFilter } from './shared/common/filters/global-exception.filter';
import { LoggingInterceptor } from './shared/common/interceptors/logging.interceptor';
import { CorrelationIdMiddleware } from './shared/common/middleware/correlation-id.middleware';
import helmet from 'helmet';

// Cargar variables de entorno desde .env
dotenv.config();

async function bootstrap() {
    const logger = new Logger('Bootstrap');

    const app = await NestFactory.create(AppModule, {
        logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    // 🔒 SEGURIDAD: Helmet - Protección de Headers HTTP
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                scriptSrc: ["'self'"],
                imgSrc: ["'self'", 'data:', 'https:'],
            },
        },
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true,
        },
        frameguard: { action: 'deny' },
        noSniff: true,
        xssFilter: true,
    }));
    logger.log('✅ Helmet security headers enabled');

    // 🔒 SEGURIDAD: CORS con Whitelist Dinámica
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
        'http://localhost:4200',
        'http://localhost:4201',
        'http://localhost:4202',
        'http://localhost:4203',
        'http://localhost:5000',
        'http://localhost:8080',
    ];

    app.enableCors({
        origin: (origin, callback) => {
            // Permitir requests sin origin (ej: Postman, curl)
            if (!origin) {
                callback(null, true);
                return;
            }

            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                logger.warn(`🚫 CORS blocked origin: ${origin}`);
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-ID'],
        optionsSuccessStatus: 204,
    });

    // ✅ VALIDACIÓN: Pipe Global Estricto
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true, // Elimina propiedades no definidas en DTOs
            forbidNonWhitelisted: true, // Rechaza requests con campos extras
            transform: true, // Transforma tipos automáticamente
            transformOptions: {
                enableImplicitConversion: true,
                exposeDefaultValues: true,
            },
            exceptionFactory: (errors) => {
                // Log detallado de errores de validación
                logger.debug('Validation Errors:', JSON.stringify(errors, null, 2));

                const messages = errors.map((err) => ({
                    field: err.property,
                    errors: Object.values(err.constraints || {}),
                    value: err.value,
                }));

                return new BadRequestException({
                    statusCode: 400,
                    message: 'Validation failed',
                    errors: messages,
                    timestamp: new Date().toISOString(),
                });
            },
        }),
    );

    // 📊 OBSERVABILIDAD: Global Exception Filter
    app.useGlobalFilters(new GlobalExceptionFilter());

    // 📊 OBSERVABILIDAD: Logging Interceptor
    app.useGlobalInterceptors(new LoggingInterceptor());

    // 🔍 TRAZABILIDAD: Correlation ID Middleware
    app.use(CorrelationIdMiddleware);

    // 🌐 API Prefix
    app.setGlobalPrefix('api/v1');

    // 📚 SWAGGER: Documentación OpenAPI
    const config = new DocumentBuilder()
        .setTitle('Cotizaciones Grúas API')
        .setDescription(
            'API Backend para Sistema de Cotizaciones de Grúas - Arquitectura Vertical Slices 2025',
        )
        .setVersion('1.0.0')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Ingrese su token JWT',
            },
            'JWT-auth',
        )
        .addTag('users', 'Gestión de Usuarios')
        .addTag('equipos', 'Gestión de Equipos')
        .addTag('cotizaciones', 'Gestión de Cotizaciones')
        .addTag('clientes', 'Gestión de Clientes')
        .addTag('auth', 'Autenticación y Autorización')
        .addTag('logistics', 'Logística y Operaciones')
        .addTag('comisiones', 'Gestión de Comisiones')
        .addTag('notifications', 'Sistema de Notificaciones')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
        customSiteTitle: 'Cotizaciones Grúas API Docs',
        customCss: '.swagger-ui .topbar { display: none }',
    });

    // 🛑 RESILIENCIA: Graceful Shutdown
    app.enableShutdownHooks();

    process.on('SIGTERM', async () => {
        logger.warn('🛑 SIGTERM received, closing HTTP server...');
        await app.close();
        logger.log('✅ HTTP server closed gracefully');
        process.exit(0);
    });

    process.on('SIGINT', async () => {
        logger.warn('🛑 SIGINT received, closing HTTP server...');
        await app.close();
        logger.log('✅ HTTP server closed gracefully');
        process.exit(0);
    });

    const port = process.env.PORT || 3000;
    await app.listen(port);

    // Banner de inicio
    console.log('');
    console.log('🚀 ════════════════════════════════════════════════════════════════');
    console.log(`🚀 Server running on http://localhost:${port}`);
    console.log(`📡 API prefix: /api/v1`);
    console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
    console.log(`🔐 CORS enabled for: ${allowedOrigins.join(', ')}`);
    console.log(`✅ Helmet Security Headers: ACTIVE`);
    console.log(`✅ Rate Limiting (Throttler): ACTIVE`);
    console.log(`✅ Global Exception Filter: ACTIVE`);
    console.log(`✅ Logging Interceptor: ACTIVE (JSON format)`);
    console.log(`✅ Correlation ID: ACTIVE`);
    console.log(`✅ Validation Pipe: STRICT MODE`);
    console.log(`✅ Graceful Shutdown: ENABLED`);
    console.log('🚀 ════════════════════════════════════════════════════════════════');
    console.log('');
}

bootstrap();

