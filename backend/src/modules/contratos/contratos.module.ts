import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contrato } from './entities/contrato.entity';
import { ContratosService } from './contratos.service';
import { CotizacionesModule } from '../../cotizaciones/cotizaciones.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Contrato])
    ],
    providers: [ContratosService],
    exports: [ContratosService]
})
export class ContratosModule { }
