import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { CmsService } from './cms.service';
import { CmsPage } from './entities/cms-page.entity';

@Controller('cms')
export class CmsController {
    constructor(private readonly cmsService: CmsService) { }

    @Get('pages')
    findAll() {
        return this.cmsService.findAll();
    }

    @Get('pages/:id')
    findOne(@Param('id') id: string) {
        return this.cmsService.findOne(id);
    }

    @Post('pages')
    create(@Body() page: Partial<CmsPage>) {
        return this.cmsService.create(page);
    }

    @Put('pages/:id')
    update(@Param('id') id: string, @Body() page: Partial<CmsPage>) {
        return this.cmsService.update(id, page);
    }

    @Delete('pages/:id')
    delete(@Param('id') id: string) {
        return this.cmsService.delete(id);
    }

    @Get('themes')
    getThemes() {
        return this.cmsService.getThemes();
    }
}
