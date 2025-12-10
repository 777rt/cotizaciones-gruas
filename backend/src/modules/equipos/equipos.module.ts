import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EquiposController } from './equipos.controller';
import { EquiposService } from './equipos.service';
import { Equipo } from './entities/equipo.entity';
import { EquipoConfiguracion } from './entities/equipo-configuracion.entity';
import { EquipoMantenimiento } from './entities/equipo-mantenimiento.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Equipo, EquipoConfiguracion, EquipoMantenimiento])],
  controllers: [EquiposController],
  providers: [EquiposService],
  exports: [EquiposService],
})
export class EquiposModule { }
