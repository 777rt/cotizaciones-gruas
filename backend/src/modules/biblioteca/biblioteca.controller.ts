import { Controller, Get, Post, Delete, Body, Query, Param } from '@nestjs/common';
import { BibliotecaService } from './biblioteca.service';
import { CategoriaDocumento } from './entities/documento-tecnico.entity';

@Controller('biblioteca')
export class BibliotecaController {
    constructor(private readonly bibliotecaService: BibliotecaService) { }

    @Get()
    findAll(
        @Query('categoria') categoria?: CategoriaDocumento,
        @Query('modelo') modelo?: string
    ) {
        return this.bibliotecaService.findAll(categoria, modelo);
    }

    @Get('pack/:modelo')
    getPack(@Param('modelo') modelo: string) {
        return this.bibliotecaService.getSuggestedPack(modelo);
    }

    @Post()
    create(@Body() body: any) {
        return this.bibliotecaService.create(body);
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.bibliotecaService.delete(+id);
    }
}
