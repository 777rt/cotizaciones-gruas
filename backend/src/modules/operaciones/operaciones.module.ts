import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdenTrabajo } from './entities/orden-trabajo.entity';
import { RegistroHoras } from './entities/registro-horas.entity';
import { OperacionesService } from './operaciones.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([OrdenTrabajo, RegistroHoras])
    ],
    providers: [OperacionesService],
    exports: [OperacionesService]
})
export class OperacionesModule { }
