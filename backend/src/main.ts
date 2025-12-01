import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable validation
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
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
