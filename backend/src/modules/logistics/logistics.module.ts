
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogisticsController } from './logistics.controller';
import { LogisticsService } from './logistics.service';
import { Equipo } from '../equipos/entities/equipo.entity';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Equipo, Cotizacion])
    ],
    controllers: [LogisticsController],
    providers: [LogisticsService],
    exports: [LogisticsService],
})
export class LogisticsModule { }
