import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DamController } from './dam.controller';
import { DamService } from './dam.service';
import { Asset } from './entities/asset.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Asset])],
    controllers: [DamController],
    providers: [DamService],
    exports: [DamService]
})
export class DamModule { }
