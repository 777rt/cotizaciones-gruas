import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComisionesController } from './comisiones.controller';
import { ComisionesService } from './comisiones.service';
import { Comision } from './entities/comision.entity';
import { CotizacionesModule } from '../../cotizaciones/cotizaciones.module'; // To link with Quotes
import { UsersModule } from '../../modules/users/users.module'; // For sales rep info

@Module({
    imports: [
        TypeOrmModule.forFeature([Comision]),
        CotizacionesModule,
        UsersModule
    ],
    controllers: [ComisionesController],
    providers: [ComisionesService],
    exports: [ComisionesService]
})
export class ComisionesModule { }
