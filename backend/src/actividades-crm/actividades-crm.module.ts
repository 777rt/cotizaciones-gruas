import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { ActividadesCrmService } from './actividades-crm.service';
import { ActividadesCrmController } from './actividades-crm.controller';
import { ActividadCRM } from './entities/actividad-crm.entity';
import { RecordatorioAutomatico } from './entities/recordatorio-automatico.entity';
import { GoogleStrategy } from './auth/google.strategy';
import { OutlookStrategy } from './auth/outlook.strategy';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        TypeOrmModule.forFeature([ActividadCRM, RecordatorioAutomatico]),
        PassportModule,
        ConfigModule
    ],
    controllers: [ActividadesCrmController],
    providers: [ActividadesCrmService, GoogleStrategy, OutlookStrategy],
})
export class ActividadesCrmModule { }
