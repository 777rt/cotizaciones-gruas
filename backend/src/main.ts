import { NestFactory } from '@nestjs/core';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';

// Cargar variables de entorno desde .env
dotenv.config();

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable validation
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: (errors) => {
            console.log('Validation Errors:', errors);
            const fs = require('fs');
            try {
                fs.writeFileSync('c:/Users/usuario3/Desktop/cotizaciones-gruas/validation_errors.log', JSON.stringify(errors, null, 2));
            } catch (e) {
                console.error('Error writing log:', e);
            }
            return new BadRequestException(errors);
        }
    }));

    app.enableCors({
        origin: 'http://localhost:4200',
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
        optionsSuccessStatus: 204,
    });

    app.setGlobalPrefix('api/v1');

    console.log('🚀 Server running on http://localhost:3000');
    console.log('📡 API prefix: /api/v1');
    console.log('🔐 CORS enabled for: http://localhost:4200');

    await app.listen(3000);
}
bootstrap();
