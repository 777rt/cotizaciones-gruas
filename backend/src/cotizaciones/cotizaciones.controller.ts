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
    ParseIntPipe,
    Patch,
    UseInterceptors,
    UploadedFile,
    BadRequestException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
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

/**
 * Controller for managing Quotations.
 * Exposes endpoints for CRUD operations, state transitions, item management, and document generation.
 */
@Controller('cotizaciones')
@UseGuards(JwtAuthGuard)
export class CotizacionesController {
    constructor(
        private readonly cotizacionesService: CotizacionesService,
        private readonly estadosService: CotizacionesEstadosService,
        private readonly itemsService: CotizacionesItemsService
    ) { }

    /**
     * Creates a new quotation.
     */
    @Post()
    async create(@Body() dto: CreateCotizacionDto, @Request() req) {
        return this.cotizacionesService.create(dto, req.user.id);
    }

    /**
     * Retrieves dashboard statistics (Financial & Status distribution).
     * Must be defined before :id parameter route to avoid conflicts.
     */
    @Get('stats/dashboard')
    async getDashboardStats() {
        return this.cotizacionesService.getDashboardStats();
    }

    /**
     * Retrieves all quotations with optional filtering.
     * @param filtros Query parameters for filtering (status, client, date range, etc.)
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
     * Retrieves all versions of a specific quotation.
     * @param id The ID of the current quotation to find related versions for.
     */
    @Get(':id/versiones')
    async getVersiones(@Param('id') id: string) {
        const current = await this.cotizacionesService.findOne(+id);
        return this.cotizacionesService.getVersiones(current.numero);
    }

    /**
     * Retrieves a single quotation by ID.
     * @param includeAll 'true' to include all related entities (history, versions, etc.)
     */
    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number, @Query('includeAll') includeAll?: string) {
        return this.cotizacionesService.findOne(id, includeAll === 'true');
    }

    /**
     * Updates an existing quotation.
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
     * Soft deletes a quotation.
     */
    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return this.cotizacionesService.remove(id, req.user.id);
    }

    // ==================== ITEMS MANAGEMENT ====================

    /**
     * Adds an item to a quotation.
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
     * Updates an existing item.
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
     * Removes an item from a quotation.
     */
    @Delete('items/:itemId')
    async removeItem(@Param('itemId', ParseIntPipe) itemId: number, @Request() req) {
        return this.itemsService.remove(itemId, req.user.id);
    }

    /**
     * Reorders items within a quotation.
     */
    @Post(':id/items/reordenar')
    async reordenarItems(
        @Param('id', ParseIntPipe) id: number,
        @Body() itemsOrden: { id: number; orden: number }[]
    ) {
        return this.itemsService.reordenar(id, itemsOrden);
    }

    // ==================== STATE MANAGEMENT ====================

    /**
     * Legacy endpoint for changing status (kept for frontend compatibility).
     */
    @Post(':id/change-status')
    async changeStatusLegacy(@Param('id', ParseIntPipe) id: number, @Body('estado') estado: any, @Request() req) {
        return this.cotizacionesService.changeStatus(id, estado, req.user.id);
    }

    /**
     * Updates the status of a quotation via PATCH.
     */
    @Patch(':id/estado')
    async updateStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body('estado') estado: any,
        @Request() req
    ) {
        return this.cotizacionesService.changeStatus(id, estado, req.user.id);
    }

    /**
     * Submits the quotation for approval.
     */
    @Post(':id/enviar-aprobacion')
    async enviarAAprobacion(@Param('id', ParseIntPipe) id: number, @Request() req) {
        await this.estadosService.enviarAAprobacion(id, req.user.id);
        return { message: 'Cotización enviada a aprobación' };
    }

    /**
     * Creates a new version (branch) of the quotation.
     */
    @Post(':id/version')
    async crearVersion(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return this.cotizacionesService.crearVersion(id, req.user.id);
    }

    /**
     * Approves a quotation.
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
     * Rejects a quotation.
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
     * Returns a quotation for revision.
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

    // ==================== COMMENTS ====================

    /**
     * Adds a comment to a quotation.
     * @todo Implement comment service integration.
     */
    @Post(':id/comentarios')
    async addComentario(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CreateComentarioDto,
        @Request() req
    ) {
        return { message: 'Comentario agregado' };
    }

    // ==================== DOCUMENTS ====================

    /**
     * Generates a PDF document for the quotation.
     * @todo Implement document service.
     */
    @Post(':id/generar-pdf')
    async generarPdf(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return { message: 'PDF generado' };
    }

    /**
     * Generates an Excel document for the quotation.
     * @todo Implement document service.
     */
    @Post(':id/generar-excel')
    async generarExcel(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return { message: 'Excel generado' };
    }

    /**
     * Generates a shareable link for the quotation.
     * @todo Implement sharing service.
     */
    @Post(':id/compartir')
    async compartir(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return { message: 'Enlace generado' };
    }

    /**
     * Uploads an attachment to the quotation.
     */
    @Post(':id/archivos')
    @UseInterceptors(FileInterceptor('file'))
    async uploadArchivo(
        @Param('id', ParseIntPipe) id: number,
        @UploadedFile() file: Express.Multer.File,
        @Request() req
    ) {
        if (!file) {
            throw new BadRequestException('No se ha subido ningún archivo');
        }
        return this.cotizacionesService.uploadArchivo(id, file, req.user.id);
    }
}
