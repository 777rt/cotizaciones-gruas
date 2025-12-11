import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DatabaseModule } from './config/database.config';
import { ClientsModule } from './modules/clients/clients.module';
import { EquiposModule } from './modules/equipos/equipos.module';
import { IndicadoresModule } from './modules/indicadores/indicadores.module';

@Module({
    imports: [
        DatabaseModule,
        AuthModule,
        UsersModule,
        ClientsModule,
        EquiposModule,
        IndicadoresModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
