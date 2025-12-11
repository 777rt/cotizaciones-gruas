import { Module } from '@nestjs/common';
import { IndicadoresController } from './indicadores.controller';

@Module({
    controllers: [IndicadoresController]
})
export class IndicadoresModule { }
