import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BibliotecaController } from './biblioteca.controller';
import { BibliotecaService } from './biblioteca.service';
import { DocumentoTecnico } from './entities/documento-tecnico.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([DocumentoTecnico])
    ],
    controllers: [BibliotecaController],
    providers: [BibliotecaService],
    exports: [BibliotecaService]
})
export class BibliotecaModule { }
