import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ActividadesCrmService } from './actividades-crm.service';
import { CreateActividadCrmDto } from './dto/create-actividad-crm.dto';
import { UpdateActividadCrmDto } from './dto/update-actividad-crm.dto';

@Controller('actividades-crm')
export class ActividadesCrmController {
    constructor(private readonly actividadesCrmService: ActividadesCrmService) { }

    // ========== CRUD ACTIVIDADES ==========

    @Post('actividades')
    create(@Body() createDto: CreateActividadCrmDto) {
        return this.actividadesCrmService.create(createDto);
    }

    @Get('actividades')
    findAll() {
        return this.actividadesCrmService.findAll();
    }

    @Get('actividades/:id')
    findOne(@Param('id') id: string) {
        return this.actividadesCrmService.findOne(+id);
    }

    @Patch('actividades/:id')
    update(@Param('id') id: string, @Body() updateDto: UpdateActividadCrmDto) {
        return this.actividadesCrmService.update(+id, updateDto);
    }

    @Delete('actividades/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string) {
        return this.actividadesCrmService.remove(+id);
    }

    @Patch('actividades/:id/completar')
    completar(@Param('id') id: string, @Body() resultado?: any) {
        return this.actividadesCrmService.completar(+id, resultado);
    }

    // ========== RECORDATORIOS ==========

    @Get('recordatorios')
    findAllRecordatorios() {
        return this.actividadesCrmService.findAllRecordatorios();
    }

    @Patch('recordatorios/:id/leer')
    marcarRecordatorioLeido(@Param('id') id: string) {
        return this.actividadesCrmService.marcarRecordatorioLeido(+id);
    }

    // ========== FILTROS ==========

    @Get('actividades/filtro/hoy')
    getActividadesHoy() {
        return this.actividadesCrmService.getActividadesHoy();
    }

    @Get('actividades/filtro/pendientes')
    getActividadesPendientes() {
        return this.actividadesCrmService.getActividadesPendientes();
    }

    @Get('recordatorios/filtro/no-leidos')
    getRecordatoriosNoLeidos() {
        return this.actividadesCrmService.getRecordatoriosNoLeidos();
    }

    // ========== SINCRONIZACIÓN ==========

    @Get('auth/google')
    @UseGuards(AuthGuard('google'))
    async googleAuth(@Req() req) { }

    @Get('auth/google/callback')
    @UseGuards(AuthGuard('google'))
    googleAuthRedirect(@Req() req) {
        return this.actividadesCrmService.googleLogin(req);
    }

    @Get('auth/outlook')
    @UseGuards(AuthGuard('windowslive'))
    async outlookAuth(@Req() req) {
        // Guard inicia el flujo OAuth
    }

    @Get('auth/outlook/callback')
    @UseGuards(AuthGuard('windowslive'))
    outlookAuthRedirect(@Req() req) {
        return this.actividadesCrmService.outlookLogin(req);
    }

    @Post('sincronizar/google/:id')
    async sincronizarConGoogle(@Param('id') id: string, @Body() body: { accessToken: string }) {
        if (!body.accessToken) {
            return { message: 'Token de Google requerido para sincronizar' };
        }
        return this.actividadesCrmService.sincronizarConGoogle(+id, body.accessToken);
    }

    @Post('sincronizar/outlook/:id')
    sincronizarConOutlook(@Param('id') id: string) {
        return this.actividadesCrmService.sincronizarConOutlook(+id);
    }

    @Post('sincronizar/:proveedor/todas')
    sincronizarTodas(@Param('proveedor') proveedor: 'google' | 'outlook') {
        return this.actividadesCrmService.sincronizarTodas(proveedor);
    }
}
