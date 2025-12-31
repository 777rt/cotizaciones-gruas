import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { AdvancedAnalyticsController } from './advanced-analytics.controller';
import { AdvancedAnalyticsService } from './advanced-analytics.service';
import { KpiTarget } from './entities/kpi-target.entity';
import { Equipo } from '../equipos/entities/equipo.entity';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';
import { CotizacionItem } from '../../cotizaciones/entities/cotizacion-item.entity';
import { EquipoMantenimiento } from '../equipos/entities/equipo-mantenimiento.entity';
import { Contrato } from '../contratos/entities/contrato.entity';
import { Client } from '../clients/entities/client.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            KpiTarget,
            Equipo,
            Cotizacion,
            CotizacionItem,
            EquipoMantenimiento,
            Contrato,
            Client
        ])
    ],
    controllers: [AnalyticsController, AdvancedAnalyticsController],
    providers: [AnalyticsService, AdvancedAnalyticsService],
    exports: [AnalyticsService, AdvancedAnalyticsService]
})
export class AnalyticsModule { }
