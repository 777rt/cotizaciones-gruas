import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contrato } from './entities/contrato.entity';
import { ContratosService } from './contratos.service';
import { ContratosController } from './contratos.controller';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Contrato, Cotizacion])
    ],
    controllers: [ContratosController],
    providers: [ContratosService],
    exports: [ContratosService]
})
export class ContratosModule { }
