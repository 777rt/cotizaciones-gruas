import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'cotizaciones_gruas',
      autoLoadEntities: true,
      synchronize: false, // Desactivado - hay error de índice duplicado en BD
    }),
  ],
})
export class DatabaseModule { }
