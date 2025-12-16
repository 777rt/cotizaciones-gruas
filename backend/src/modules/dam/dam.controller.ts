import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { DamService } from './dam.service';
import { Asset } from './entities/asset.entity';

@Controller('dam')
export class DamController {
    constructor(private readonly damService: DamService) { }

    @Get('assets')
    findAll(@Query('folder') folder?: string) {
        return this.damService.findAll(folder);
    }

    @Post('assets/upload')
    upload(@Body() fileData: Partial<Asset>) {
        return this.damService.upload(fileData);
    }

    @Delete('assets/:id')
    delete(@Param('id') id: string) {
        return this.damService.delete(id);
    }

    @Post('assets/:id/optimize')
    optimize(@Param('id') id: string) {
        return this.damService.optimize(id);
    }
}
