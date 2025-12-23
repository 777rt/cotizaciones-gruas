import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Cotizacion } from '../cotizaciones/entities/cotizacion.entity';
import { Equipo } from '../modules/equipos/entities/equipo.entity';
import { Client } from '../modules/clients/entities/client.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Cotizacion, Equipo, Client])
    ],
    controllers: [DashboardController],
    providers: [DashboardService],
    exports: [DashboardService]
})
export class DashboardModule { }
