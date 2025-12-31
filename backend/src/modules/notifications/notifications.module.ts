import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { EmailService } from './email.service';
import { SystemAlert } from './entities/system-alert.entity';
import { AlertConfig } from './entities/alert-config.entity';
import { User } from '../users/user.entity';
import { EquipoMantenimiento } from '../equipos/entities/equipo-mantenimiento.entity';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            SystemAlert,
            AlertConfig,
            User,
            EquipoMantenimiento
        ]),
        AnalyticsModule
    ],
    controllers: [NotificationsController],
    providers: [NotificationsService, EmailService],
    exports: [NotificationsService],
})
export class NotificationsModule { }
