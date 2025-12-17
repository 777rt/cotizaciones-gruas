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
        forbidNonWhitelisted: false, // Changed to false to allow extra fields
        transform: true,
        transformOptions: {
            enableImplicitConversion: true, // Automatically convert types
            exposeDefaultValues: true,
        },
        exceptionFactory: (errors) => {
            console.log('Validation Errors:', errors);
            const fs = require('fs');
            try {
                fs.writeFileSync('c:/Users/usuario3/Desktop/cotizaciones-gruas/validation_errors.log', JSON.stringify(errors, null, 2));
            } catch (e) {
                console.error('Error writing log:', e);
            }
            // Return detailed validation errors
            const messages = errors.map(err => ({
                field: err.property,
                errors: Object.values(err.constraints || {})
            }));
            return new BadRequestException({ message: messages, statusCode: 400 });
        }
    }));

    app.enableCors({
        origin: [
            'http://localhost:4200',
            'http://localhost:4201',
            'http://localhost:4202',
            'http://localhost:4203',
            'http://localhost:5000',
            'http://localhost:8080'
        ],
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

