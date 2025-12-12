import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    Request,
    UseGuards,
    ParseIntPipe
} from '@nestjs/common';
import { JwtAuthGuard } from '../modules/auth/guards/jwt-auth.guard';
import { CotizacionesService } from './cotizaciones.service';
import { CotizacionesEstadosService } from './cotizaciones-estados.service';
import { CotizacionesItemsService } from './cotizaciones-items.service';
import {
    CreateCotizacionDto,
    UpdateCotizacionDto,
    CreateItemDto,
    CreateComentarioDto,
    AprobarCotizacionDto,
    RechazarCotizacionDto,
    DevolverRevisionDto
} from './dto';

@Controller('cotizaciones')
@UseGuards(JwtAuthGuard)
export class CotizacionesController {
    constructor(
        private readonly cotizacionesService: CotizacionesService,
        private readonly estadosService: CotizacionesEstadosService,
        private readonly itemsService: CotizacionesItemsService
    ) { }

    /**
     * Crear nueva cotización
     */
    @Post()
    async create(@Body() dto: CreateCotizacionDto, @Request() req) {
        return this.cotizacionesService.create(dto, req.user.id);
    }

    /**
     * Obtener todas las cotizaciones
     */
    @Get()
    async findAll(@Query() filtros: any, @Request() req) {
        return this.cotizacionesService.findAll(
            filtros,
            req.user.id,
            req.user.rol
        );
    }

    /**
     * Obtener una cotización por ID
     */
    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number, @Query('includeAll') includeAll?: string) {
        return this.cotizacionesService.findOne(id, includeAll === 'true');
    }

    /**
     * Actualizar cotización
     */
    @Put(':id')
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateCotizacionDto,
        @Request() req
    ) {
        return this.cotizacionesService.update(id, dto, req.user.id, req.user.rol);
    }

    /**
     * Eliminar cotización
     */
    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return this.cotizacionesService.remove(id, req.user.id);
    }

    // ==================== ÍTEMS ====================

    /**
     * Agregar ítem a cotización
     */
    @Post(':id/items')
    async addItem(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CreateItemDto,
        @Request() req
    ) {
        dto.cotizacion_id = id;
        return this.itemsService.create(dto, req.user.id);
    }

    /**
     * Actualizar ítem
     */
    @Put('items/:itemId')
    async updateItem(
        @Param('itemId', ParseIntPipe) itemId: number,
        @Body() dto: Partial<CreateItemDto>,
        @Request() req
    ) {
        return this.itemsService.update(itemId, dto, req.user.id);
    }

    /**
     * Eliminar ítem
     */
    @Delete('items/:itemId')
    async removeItem(@Param('itemId', ParseIntPipe) itemId: number, @Request() req) {
        return this.itemsService.remove(itemId, req.user.id);
    }

    /**
     * Reordenar ítems
     */
    @Post(':id/items/reordenar')
    async reordenarItems(
        @Param('id', ParseIntPipe) id: number,
        @Body() itemsOrden: { id: number; orden: number }[]
    ) {
        return this.itemsService.reordenar(id, itemsOrden);
    }

    // ==================== ESTADOS ====================

    /**
     * Enviar a aprobación
     */
    @Post(':id/enviar-aprobacion')
    async enviarAAprobacion(@Param('id', ParseIntPipe) id: number, @Request() req) {
        await this.estadosService.enviarAAprobacion(id, req.user.id);
        return { message: 'Cotización enviada a aprobación' };
    }

    /**
     * Aprobar cotización
     */
    @Post(':id/aprobar')
    async aprobar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: AprobarCotizacionDto,
        @Request() req
    ) {
        await this.estadosService.aprobar(id, req.user.id, dto);
        return { message: 'Cotización aprobada exitosamente' };
    }

    /**
     * Rechazar cotización
     */
    @Post(':id/rechazar')
    async rechazar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: RechazarCotizacionDto,
        @Request() req
    ) {
        await this.estadosService.rechazar(id, req.user.id, dto);
        return { message: 'Cotización rechazada' };
    }

    /**
     * Devolver para revisión
     */
    @Post(':id/devolver-revision')
    async devolverRevision(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: DevolverRevisionDto,
        @Request() req
    ) {
        await this.estadosService.devolverParaRevision(id, req.user.id, dto);
        return { message: 'Cotización devuelta para revisión' };
    }

    // ==================== COMENTARIOS ====================

    /**
     * Agregar comentario
     */
    @Post(':id/comentarios')
    async addComentario(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CreateComentarioDto,
        @Request() req
    ) {
        // TODO: Implementar servicio de comentarios
        return { message: 'Comentario agregado' };
    }

    // ==================== DOCUMENTOS ====================

    /**
     * Generar PDF
     */
    @Post(':id/generar-pdf')
    async generarPdf(@Param('id', ParseIntPipe) id: number, @Request() req) {
        // TODO: Implementar servicio de documentos
        return { message: 'PDF generado' };
    }

    /**
     * Generar Excel
     */
    @Post(':id/generar-excel')
    async generarExcel(@Param('id', ParseIntPipe) id: number, @Request() req) {
        // TODO: Implementar servicio de documentos
        return { message: 'Excel generado' };
    }

    /**
     * Compartir cotización
     */
    @Post(':id/compartir')
    async compartir(@Param('id', ParseIntPipe) id: number, @Request() req) {
        // TODO: Implementar servicio de compartir
        return { message: 'Enlace generado' };
    }
}
