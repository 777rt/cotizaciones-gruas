import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DatabaseModule } from './config/database.config';
import { ClientsModule } from './modules/clients/clients.module';
import { EquiposModule } from './modules/equipos/equipos.module';
import { IndicadoresModule } from './modules/indicadores/indicadores.module';
import { ActivityLogsModule } from './modules/activity-logs/activity-logs.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CotizacionesModule } from './cotizaciones/cotizaciones.module';
import { GeocodingModule } from './modules/geocoding/geocoding.module';

@Module({
    imports: [
        DatabaseModule,
        AuthModule,
        UsersModule,
        ClientsModule,
        EquiposModule,
        IndicadoresModule,
        ActivityLogsModule,
        NotificationsModule,
        CotizacionesModule,
        GeocodingModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
