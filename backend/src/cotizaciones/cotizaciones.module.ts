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
    CotizacionDocumento
} from './entities';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Cotizacion,
            CotizacionItem,
            CotizacionComentario,
            CotizacionHistorial,
            CotizacionVersion,
            CotizacionDocumento
        ])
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
