import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DatabaseModule } from './config/database.config';
import { ClientsModule } from './modules/clients/clients.module';

@Module({
    imports: [
        DatabaseModule,
        AuthModule,
        UsersModule,
        ClientsModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
