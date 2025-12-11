import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DatabaseModule } from './config/database.config';
import { ClientsModule } from './modules/clients/clients.module';
import { EquiposModule } from './modules/equipos/equipos.module';
import { IndicadoresModule } from './modules/indicadores/indicadores.module';
import { ActivityLogsModule } from './modules/activity-logs/activity-logs.module';
import { NotificationsModule } from './modules/notifications/notifications.module';

@Module({
    imports: [
        DatabaseModule,
        AuthModule,
        UsersModule,
        ClientsModule,
        EquiposModule,
        IndicadoresModule,
        ActivityLogsModule,
        NotificationsModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
