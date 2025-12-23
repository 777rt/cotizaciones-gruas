import { Module } from '@nestjs/common';
import { MaintenanceController } from './maintenance.controller';
import { MaintenanceService } from './maintenance.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemConfig } from '../system-config/entities/system-config.entity';
import { Backup } from '../system-config/entities/backup.entity';

import { CatalogoFalla } from './entities/catalogo-falla.entity';

@Module({
    imports: [TypeOrmModule.forFeature([SystemConfig, Backup, CatalogoFalla])],
    controllers: [MaintenanceController],
    providers: [MaintenanceService],
})
export class MaintenanceModule { }
