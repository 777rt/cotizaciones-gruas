import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CotizacionesController } from './cotizaciones.controller';
import { CotizacionesService } from './cotizaciones.service';
import { CotizacionesEstadosService } from './cotizaciones-estados.service';
import { CotizacionesItemsService } from './cotizaciones-items.service';
import {
    Cotizacion,
    CotizacionItem,
    CotizacionComentario,
    CotizacionHistorial,
    CotizacionVersion,
    CotizacionDocumento,
    CotizacionArchivo
} from './entities';
import { MulterModule } from '@nestjs/platform-express';
import { EquiposModule } from '../modules/equipos/equipos.module';
import { FacturacionModule } from '../modules/facturacion/facturacion.module';
import { ContratosModule } from '../modules/contratos/contratos.module';
import { OperacionesModule } from '../modules/operaciones/operaciones.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Cotizacion,
            CotizacionItem,
            CotizacionComentario,
            CotizacionHistorial,
            CotizacionVersion,
            CotizacionVersion,
            CotizacionDocumento,
            CotizacionArchivo
        ]),
        MulterModule.register({
            dest: './uploads/cotizaciones',
        }),
        EquiposModule,
        FacturacionModule,
        ContratosModule,
        OperacionesModule
    ],
    controllers: [CotizacionesController],
    providers: [
        CotizacionesService,
        CotizacionesEstadosService,
        CotizacionesItemsService
    ],
    exports: [
        CotizacionesService,
        CotizacionesEstadosService,
        CotizacionesItemsService
    ]
})
export class CotizacionesModule { }
