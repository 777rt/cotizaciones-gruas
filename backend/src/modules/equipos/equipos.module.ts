import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EquiposController } from './equipos.controller';
import { EquiposService } from './equipos.service';
import { Equipo } from './entities/equipo.entity';
import { EquipoConfiguracion } from './entities/equipo-configuracion.entity';
import { EquipoMantenimiento } from './entities/equipo-mantenimiento.entity';
import { EquipoUbicacion } from './entities/equipo-ubicacion.entity';
import { EquipoEvento } from './entities/equipo-evento.entity';
import { MovimientoEquipo } from './entities/movimiento-equipo.entity';
import { EquipoReserva } from './entities/equipo-reserva.entity';
import { EquipoComponente } from './entities/equipo-componente.entity';
import { ClaseTecnica, Caracteristica } from './entities/caracteristica.entity';
import { EquipoCaracteristicaValor } from './entities/equipo-valor.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Equipo,
      EquipoConfiguracion,
      EquipoMantenimiento,
      EquipoUbicacion,
      EquipoEvento,
      MovimientoEquipo,
      EquipoReserva,
      EquipoComponente,
      ClaseTecnica,
      Caracteristica,
      EquipoCaracteristicaValor
    ]),
  ],
  controllers: [EquiposController],
  providers: [EquiposService],
  exports: [EquiposService],
})
export class EquiposModule { }
