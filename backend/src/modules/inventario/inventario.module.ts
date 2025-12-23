
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Centro } from './entities/centro.entity';
import { Almacen } from './entities/almacen.entity';
import { MovimientoInventario } from './entities/movimiento-inventario.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Centro, Almacen, MovimientoInventario])],
    controllers: [],
    providers: [],
    exports: [TypeOrmModule],
})
export class InventarioModule { }
