import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import {
    CreateCotizacionDto,
    UpdateCotizacionDto
} from './dto';
import {
    Cotizacion,
    CotizacionHistorial,
    EstadoCotizacion,
    CotizacionItem,
    CotizacionArchivo
} from './entities';
import { CotizacionesItemsService } from './cotizaciones-items.service';
import { EquiposService } from '../modules/equipos/equipos.service';
import { EstadoComercialEquipo } from '../modules/equipos/entities/equipo.entity';
import { FacturacionService } from '../modules/facturacion/facturacion.service';
import { ContratosService } from '../modules/contratos/contratos.service';
import { OperacionesService } from '../modules/operaciones/operaciones.service';
import { Cron, CronExpression } from '@nestjs/schedule';

/**
 * Service responsible for managing Quotations (Cotizaciones).
 * Handles the lifecycle, state transitions, versioning, and integration with other modules
 * (Equipment, Invoicing, Contracts, Operations).
 */
@Injectable()
export class CotizacionesService {
    constructor(
        @InjectRepository(Cotizacion)
        private readonly cotizacionesRepository: Repository<Cotizacion>,
        @InjectRepository(CotizacionHistorial)
        private readonly historialRepository: Repository<CotizacionHistorial>,
        @InjectRepository(CotizacionArchivo)
        private readonly archivosRepository: Repository<CotizacionArchivo>,
        private readonly equiposService: EquiposService,

        private readonly facturacionService: FacturacionService,
        private readonly contratosService: ContratosService,
        private readonly operacionesService: OperacionesService,
        private readonly cotizacionesItemsService: CotizacionesItemsService,
        private readonly dataSource: DataSource
    ) { }

    /**
     * Creates a new quotation ensuring data integrity and race condition prevention.
     * Uses SERIALIZABLE transaction isolation level.
     *
     * @param dto Data transfer object containing quotation details.
     * @param usuarioId ID of the user creating the quotation.
     * @returns The created Cotizacion entity.
     */
    async create(dto: CreateCotizacionDto, usuarioId: number): Promise<Cotizacion> {
        return await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
            // Generate unique codes within the transaction
            const codigo = await this.generarCodigoInTransaction(manager);
            const numero = await this.obtenerSiguienteNumeroInTransaction(manager);

            const cotizacion = manager.create(Cotizacion, {
                validez_dias: dto.validez_dias ?? 30,
                ...dto,
                codigo,
                numero,
                cliente: { id: dto.cliente_id },
                obra_id: dto.obra_id || null,
                fecha_emision: new Date(dto.fecha_emision),
                fecha_vigencia: new Date(dto.fecha_vigencia),
                requiere_factura: dto.requiere_factura ?? true,
                iva: dto.iva ?? 19,
                estado: EstadoCotizacion.BORRADOR,
                subtotal: 0,
                total: 0,
                version: 1,
                moneda: dto.moneda || 'UF',
                revision_precios: dto.revision_precios !== undefined ? dto.revision_precios : true,
                clausula_responsabilidad: dto.clausula_responsabilidad || 'El arrendatario asume total responsabilidad por el cuidado y mantención diaria del equipo. En caso de siniestro, pérdida o robo, deberá indemnizar el 100% del valor de reposición. Cualquier daño por negligencia será de cargo del cliente. Se prohíben reparaciones sin autorización escrita.',
                clausula_penalizaciones: dto.clausula_penalizaciones || 'El incumplimiento en la devolución del equipo generará una multa de 1.5 veces la tarifa diaria por cada día de retraso. El incumplimiento del plan de mantenimiento facultará al Arrendador para ejecutar las labores con cargo al cliente mas un 20% de gastos de administración.',
                clausula_sustitucion: dto.clausula_sustitucion || 'El Arrendador podrá sustituir el equipo por otro de similares o superiores características técnicas por razones operativas o de fuerza mayor, previo aviso al Arrendatario, sin que esto genere indemnización alguna.',
                etiqueta_interna: dto.etiqueta_interna,
                responsable_firma: dto.responsable_firma,
                notas: dto.notas,
                requerimientos: dto.requerimientos,
                creador: { id: usuarioId } as any,
                precios_bloqueados: false
            });

            const saved = await manager.save(Cotizacion, cotizacion);

            return await manager.findOne(Cotizacion, {
                where: { id: saved.id },
                relations: ['cliente', 'creador', 'items']
            });
        });
    }

    /**
     * Generates a unique quotation code within a transaction context.
     * Uses pessimistic locking to prevent duplicates.
     */
    private async generarCodigoInTransaction(manager: any): Promise<string> {
        const year = new Date().getFullYear();
        const prefix = `COT-${year}-`;

        const lastCotizacion = await manager
            .createQueryBuilder(Cotizacion, 'c')
            .where('c.codigo LIKE :prefix', { prefix: `${prefix}%` })
            .orderBy('c.codigo', 'DESC')
            .setLock('pessimistic_write')
            .getOne();

        let nextNumber = 1;
        if (lastCotizacion) {
            const lastNumber = parseInt(lastCotizacion.codigo.split('-').pop() || '0');
            nextNumber = lastNumber + 1;
        }

        return `${prefix}${String(nextNumber).padStart(6, '0')}`;
    }

    /**
     * Retrieves the next available number sequence within a transaction context.
     */
    private async obtenerSiguienteNumeroInTransaction(manager: any): Promise<number> {
        const result = await manager
            .createQueryBuilder(Cotizacion, 'c')
            .select('MAX(c.numero)', 'maxNumero')
            .setLock('pessimistic_write')
            .getRawOne();

        return (result?.maxNumero || 0) + 1;
    }

    /**
     * Retrieves a list of quotations based on provided filters.
     *
     * @param filters Optional filters for state, client, project, dates, etc.
     * @param usuarioId ID of the requesting user (for role-based filtering).
     * @param rol Role of the requesting user.
     * @returns Array of Cotizacion entities.
     */
    async findAll(filters?: any, usuarioId?: number, rol?: string): Promise<Cotizacion[]> {
        const query = this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .leftJoinAndSelect('cotizacion.cliente', 'cliente')
            .leftJoinAndSelect('cotizacion.creador', 'creador')
            .leftJoinAndSelect('cotizacion.items', 'items')
            .where('cotizacion.deleted_at IS NULL');

        if (rol === 'comercial' || rol === 'usuario_estandar') {
            query.andWhere('cotizacion.creado_por_id = :usuarioId', { usuarioId });
        }

        if (filters?.estado) {
            query.andWhere('cotizacion.estado = :estado', { estado: filters.estado });
        }

        if (filters?.cliente_id) {
            query.andWhere('cotizacion.cliente_id = :clienteId', { clienteId: filters.cliente_id });
        }

        if (filters?.obra_id) {
            query.andWhere('cotizacion.obra_id = :obraId', { obraId: filters.obra_id });
        }

        if (filters?.vendedor_id) {
            query.andWhere('cotizacion.creado_por_id = :vendedorId', { vendedorId: filters.vendedor_id });
        }

        if (filters?.fecha_desde) {
            query.andWhere('cotizacion.fecha_emision >= :fechaDesde', { fechaDesde: filters.fecha_desde });
        }

        if (filters?.fecha_hasta) {
            query.andWhere('cotizacion.fecha_emision <= :fechaHasta', { fechaHasta: filters.fecha_hasta });
        }

        if (filters?.search) {
            query.andWhere(
                '(cotizacion.codigo LIKE :search OR cliente.nombre_fantasia LIKE :search OR cliente.rut LIKE :search)',
                { search: `%${filters.search}%` }
            );
        }

        query.orderBy('cotizacion.created_at', 'DESC');

        return query.getMany();
    }

    /**
     * Retrieves a single quotation by ID.
     *
     * @param id ID of the quotation.
     * @param includeAll If true, includes all related entities (history, documents, versions, approvals).
     * @returns The Cotizacion entity.
     * @throws NotFoundException if not found.
     */
    async findOne(id: number, includeAll = false): Promise<Cotizacion> {
        const query = this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .leftJoinAndSelect('cotizacion.cliente', 'cliente')
            .leftJoinAndSelect('cotizacion.creador', 'creador')
            .leftJoinAndSelect('cotizacion.items', 'items')
            .leftJoinAndSelect('items.equipo', 'equipo')
            .where('cotizacion.id = :id', { id });

        if (includeAll) {
            query
                .leftJoinAndSelect('cotizacion.comentarios', 'comentarios')
                .leftJoinAndSelect('comentarios.usuario', 'comentario_usuario')
                .leftJoinAndSelect('comentarios.respuestas', 'respuestas')
                .leftJoinAndSelect('cotizacion.historial', 'historial')
                .leftJoinAndSelect('historial.usuario', 'historial_usuario')
                .leftJoinAndSelect('cotizacion.documentos', 'documentos')
                .leftJoinAndSelect('documentos.subido_por', 'documento_usuario')
                .leftJoinAndSelect('cotizacion.versiones', 'versiones')
                .leftJoinAndSelect('versiones.creador', 'version_usuario')
                .leftJoinAndSelect('cotizacion.aprobador', 'aprobador');
        }

        const cotizacion = await query.getOne();

        if (!cotizacion) {
            throw new NotFoundException('Cotización no encontrada');
        }

        return cotizacion;
    }

    /**
     * Updates an existing quotation.
     *
     * @param id The ID of the quotation to update.
     * @param dto The data to update.
     * @param usuarioId The ID of the user performing the update.
     * @param userRole The role of the user (to enforce permissions).
     */
    async update(id: number, dto: UpdateCotizacionDto, usuarioId: number, userRole: string): Promise<Cotizacion> {
        const cotizacion = await this.findOne(id);

        if (!this.puedeEditar(cotizacion, usuarioId, userRole)) {
            throw new ForbiddenException('No tienes permisos para editar esta cotización');
        }

        if (cotizacion.estado === EstadoCotizacion.APROBADA && userRole !== 'administrador') {
            throw new BadRequestException('No se puede editar una cotización aprobada');
        }

        Object.assign(cotizacion, {
            ...dto,
            fecha_emision: dto.fecha_emision ? new Date(dto.fecha_emision) : cotizacion.fecha_emision,
            fecha_vigencia: dto.fecha_vigencia ? new Date(dto.fecha_vigencia) : cotizacion.fecha_vigencia
        });

        if (dto.cliente_id) {
            cotizacion.cliente = { id: dto.cliente_id } as any;
        }

        const updated = await this.cotizacionesRepository.save(cotizacion);

        await this.registrarHistorial(
            id,
            usuarioId,
            'modificacion',
            cotizacion.estado,
            updated.estado,
            'Cotización modificada'
        );

        return this.findOne(id);
    }

    /**
     * Changes the status of a quotation and handles related business logic (e.g., equipment locking).
     */
    async changeStatus(id: number, nuevoEstado: EstadoCotizacion, usuarioId: number): Promise<Cotizacion> {
        const cotizacion = await this.findOne(id, false);
        const estadoAnterior = cotizacion.estado;

        cotizacion.estado = nuevoEstado;

        // Logic for locking/unlocking equipment based on status
        const itemsConEquipo = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .leftJoinAndSelect('cotizacion.items', 'items')
            .where('cotizacion.id = :id', { id })
            .andWhere('items.equipo_id IS NOT NULL')
            .getOne();

        const equiposIds = itemsConEquipo?.items.map(i => i.equipo_id).filter(id => id) || [];

        if (equiposIds.length > 0) {
            if (nuevoEstado === EstadoCotizacion.GENERADA && estadoAnterior !== EstadoCotizacion.GENERADA) {
                for (const eqId of equiposIds) {
                    await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.RESERVADO, id);
                }
            }
            else if (nuevoEstado === EstadoCotizacion.APROBADA) {
                for (const eqId of equiposIds) {
                    await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.COMPROMETIDO, id);
                }
            }
            else if ([EstadoCotizacion.VENCIDA, EstadoCotizacion.RECHAZADA, EstadoCotizacion.RECHAZADA].includes(nuevoEstado)) {
                for (const eqId of equiposIds) {
                    const equipo = await this.equiposService.findOne(eqId);
                    if (equipo.cotizacionActualId === id) {
                        await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.DISPONIBLE);
                    }
                }
            }
        }

        // Post-change automated actions
        if (nuevoEstado === EstadoCotizacion.APROBADA) {
            cotizacion.fecha_aprobacion = new Date();
            cotizacion.aprobado_por_id = usuarioId;

            await this.cotizacionesItemsService.bloquearStockItems(cotizacion.items, true);
            this.generarDocumentosPostVenta(cotizacion);
        }

        cotizacion.estado = nuevoEstado;

        const updated = await this.cotizacionesRepository.save(cotizacion);

        await this.registrarHistorial(
            id,
            usuarioId,
            'cambio_estado',
            estadoAnterior,
            nuevoEstado,
            `Estado cambiado a ${nuevoEstado}`
        );

        return this.findOne(id);
    }

    /**
     * Orchestrates the generation of post-sale documents:
     * 1. Contract Draft
     * 2. Work Order (Initial Mobilization)
     * 3. Pro-Forma Invoice (Advance Payment)
     */
    private async generarDocumentosPostVenta(cotizacion: Cotizacion) {
        try {
            // 1. Contract
            await this.generarContratoBorrador(cotizacion);

            // 2. Work Order
            await this.operacionesService.generarOrdenInicial(cotizacion, cotizacion.aprobado_por_id || 1);

            // 3. Pro-Forma Invoice
            await this.generarPreFactura(cotizacion);

        } catch (error) {
            // Error handling strategy: Log to system/DB or silent fail to not block main flow.
        }
    }

    /**
     * Generates a Pro-Forma Invoice via FacturacionService.
     */
    private async generarPreFactura(cotizacion: Cotizacion) {
        try {
            const cotizacionConItems = await this.cotizacionesRepository.findOne({
                where: { id: cotizacion.id },
                relations: ['items']
            });

            await this.facturacionService.generarPreFactura({
                cotizacion_id: cotizacion.id,
                cliente_id: cotizacion.cliente_id,
                monto_neto: Number(cotizacion.subtotal),
                monto_iva: Number(cotizacion.total) - Number(cotizacion.subtotal),
                monto_total: Number(cotizacion.total),
                detalle_glosa: `Arriendo equipos según Cotización ${cotizacion.codigo}`,
                items: cotizacionConItems?.items || []
            });
        } catch (error) {
            // Error handling
        }
    }

    /**
     * Creates a contract draft via ContratosService.
     */
    async generarContratoBorrador(cotizacion: Cotizacion) {
        try {
            await this.contratosService.crearDesdeCotizacion(cotizacion, cotizacion.aprobado_por_id || 1);
        } catch (error) {
            // Error handling
        }
    }

    /**
     * Creates a new version (branch) of an existing quotation.
     * This allows for price negotiation and alternative proposals without losing history.
     */
    async crearVersion(id: number, usuarioId: number): Promise<Cotizacion> {
        const origen = await this.findOne(id, true);

        // Validation: Only allow versioning for specific states if needed
        if (![EstadoCotizacion.GENERADA, EstadoCotizacion.NEGOCIACION, EstadoCotizacion.RECHAZADA].includes(origen.estado)) {
            // Currently non-blocking, logic can be added here
        }

        const ultimaVersion = await this.cotizacionesRepository.findOne({
            where: { numero: origen.numero },
            order: { version: 'DESC' }
        });

        const nuevaVersionNum = (ultimaVersion?.version || 0) + 1;
        const baseCode = origen.codigo.split('-V')[0];
        const nuevoCodigo = `${baseCode}-V${nuevaVersionNum}`;

        const nuevaCotizacion = this.cotizacionesRepository.create({
            ...origen,
            id: undefined,
            codigo: nuevoCodigo,
            version: nuevaVersionNum,
            estado: EstadoCotizacion.BORRADOR,
            fecha_emision: new Date(),
            fecha_vigencia: origen.fecha_vigencia,
            creado_por_id: usuarioId,
            aprobado_por_id: null,
            created_at: undefined,
            updated_at: undefined,
            precios_bloqueados: false,
            items: [],
            comentarios: [],
            historial: [],
            versiones: []
        });

        const savedNew = await this.cotizacionesRepository.save(nuevaCotizacion);

        // Deep copy of items
        if (origen.items && origen.items.length > 0) {
            const nuevosItems = origen.items.map(item => ({
                ...item,
                id: undefined,
                cotizacion: { id: savedNew.id },
                created_at: undefined,
                updated_at: undefined,
            }));
            // Utilizing manager to avoid circular dependency with CotizacionesItemsService
            await this.cotizacionesRepository.manager.getRepository(CotizacionItem).save(nuevosItems);
        }

        await this.registrarHistorial(
            savedNew.id,
            usuarioId,
            'versionamiento',
            null,
            EstadoCotizacion.BORRADOR,
            `Versión ${nuevaVersionNum} creada a partir de ${origen.codigo}`
        );

        return this.findOne(savedNew.id);
    }

    /**
     * Performs a soft delete on a quotation.
     * Only allows deletion of Drafts.
     */
    async remove(id: number, usuarioId: number): Promise<void> {
        const cotizacion = await this.findOne(id);

        if (cotizacion.estado) {
            const estadoLC = String(cotizacion.estado).toLowerCase().trim();
            if (estadoLC !== EstadoCotizacion.BORRADOR && estadoLC !== 'borrador') {
                throw new BadRequestException(`Solo se pueden eliminar cotizaciones en borrador (Estado actual: ${cotizacion.estado})`);
            }
        }

        cotizacion.deleted_at = new Date();
        await this.cotizacionesRepository.save(cotizacion);
    }

    /**
     * Generates a unique code based on the current year and sequential number.
     */
    private async generarCodigo(): Promise<string> {
        const year = new Date().getFullYear();
        const lastCotizacion = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .where('cotizacion.codigo LIKE :pattern', { pattern: `COT-${year}-%` })
            .withDeleted()
            .orderBy('cotizacion.codigo', 'DESC')
            .getOne();

        let nextNum = 1;
        if (lastCotizacion) {
            const parts = lastCotizacion.codigo.split('-');
            if (parts.length === 3) {
                const lastNum = parseInt(parts[2], 10);
                if (!isNaN(lastNum)) {
                    nextNum = lastNum + 1;
                }
            }
        }

        const numero = nextNum.toString().padStart(4, '0');
        return `COT-${year}-${numero}`;
    }

    private async obtenerSiguienteNumero(): Promise<number> {
        const lastCotizacion = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .orderBy('cotizacion.numero', 'DESC')
            .getOne();

        return (lastCotizacion?.numero || 0) + 1;
    }

    private async registrarHistorial(
        cotizacionId: number,
        usuarioId: number,
        accion: string,
        estadoAnterior: string | null,
        estadoNuevo: string | null,
        descripcion: string,
        cambios?: any
    ): Promise<void> {
        const historial = this.historialRepository.create({
            cotizacion: { id: cotizacionId } as any,
            usuario: { id: usuarioId } as any,
            accion,
            estado_anterior: estadoAnterior,
            estado_nuevo: estadoNuevo,
            descripcion,
            cambios: cambios ? JSON.stringify(cambios) : null
        });

        await this.historialRepository.save(historial);
    }

    private puedeEditar(cotizacion: Cotizacion, usuarioId: number, userRole: string): boolean {
        if (userRole === 'administrador') return true;
        if (cotizacion.creado_por_id === usuarioId) {
            return [EstadoCotizacion.BORRADOR, EstadoCotizacion.OBSERVADA, EstadoCotizacion.NEGOCIACION, 'borrador'].includes(cotizacion.estado as any);
        }
        return false;
    }

    /**
     * Uploads an attachment file to a quotation.
     */
    async uploadArchivo(id: number, file: Express.Multer.File, usuarioId: number): Promise<CotizacionArchivo> {
        const archivo = this.archivosRepository.create({
            cotizacion: { id } as any,
            nombre_original: file.originalname,
            nombre_archivo: file.filename,
            mimetype: file.mimetype,
            tamano: file.size,
            created_by: usuarioId
        });

        const saved = await this.archivosRepository.save(archivo);

        await this.registrarHistorial(
            id,
            usuarioId,
            'adjunto',
            null,
            null,
            `Archivo adjunto subido: ${file.originalname}`
        );

        return saved;
    }

    /**
     * Cron Job: Runs every hour to check for expired quotations.
     * If validity date is passed, sets status to EXPIRED (VENCIDA) and releases reserved equipment.
     */
    @Cron(CronExpression.EVERY_HOUR)
    async verificarVencimientos(): Promise<void> {
        const hoy = new Date();

        const cotizacionesVencidas = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .leftJoinAndSelect('cotizacion.items', 'items')
            .where('cotizacion.estado = :estado', { estado: EstadoCotizacion.GENERADA })
            .andWhere('cotizacion.fecha_vigencia < :hoy', { hoy })
            .getMany();

        // Removed console.log for cleaner production output

        for (const cotizacion of cotizacionesVencidas) {
            cotizacion.estado = EstadoCotizacion.VENCIDA;
            cotizacion.notas = (cotizacion.notas || '') + '\n[System] Automatically marked as expired by validity date.';

            await this.cotizacionesRepository.save(cotizacion);

            const equiposIds = cotizacion.items.map(i => i.equipo_id).filter(id => id);
            for (const eqId of equiposIds) {
                const equipo = await this.equiposService.findOne(eqId);
                if (equipo.cotizacionActualId === cotizacion.id) {
                    await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.DISPONIBLE);
                }
            }

            await this.registrarHistorial(
                cotizacion.id,
                1, // System User ID
                'vencimiento_automatico',
                EstadoCotizacion.GENERADA,
                EstadoCotizacion.VENCIDA,
                'Quotation automatically expired by validity date'
            );
        }
    }

    /**
     * Aggregates dashboard statistics for quotations.
     */
    async getDashboardStats() {
        const statusCounts = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .select('cotizacion.estado', 'estado')
            .addSelect('COUNT(cotizacion.id)', 'count')
            .where('cotizacion.deleted_at IS NULL')
            .groupBy('cotizacion.estado')
            .getRawMany();

        const financialSums = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .select('SUM(cotizacion.total)', 'totalPipe')
            .addSelect("SUM(CASE WHEN cotizacion.estado = 'aceptada' THEN cotizacion.total ELSE 0 END)", 'totalWon')
            .where('cotizacion.deleted_at IS NULL')
            .getRawOne();

        const total = statusCounts.reduce((acc, curr) => acc + parseInt(curr.count), 0);
        const accepted = statusCounts.find(s => s.estado === EstadoCotizacion.APROBADA)?.count || 0;
        const rejected = statusCounts.find(s => s.estado === EstadoCotizacion.RECHAZADA)?.count || 0;
        const lost = statusCounts.find(s => s.estado === EstadoCotizacion.VENCIDA)?.count || 0;

        const closedDeals = parseInt(accepted) + parseInt(rejected) + parseInt(lost);
        const winRate = closedDeals > 0 ? (parseInt(accepted) / closedDeals) * 100 : 0;

        return {
            statusDistribution: statusCounts.reduce((acc, curr) => ({ ...acc, [curr.estado]: parseInt(curr.count) }), {}),
            financials: {
                pipelineValue: parseFloat(financialSums?.totalPipe || '0'),
                wonValue: parseFloat(financialSums?.totalWon || '0'),
                winRate: parseFloat(winRate.toFixed(1))
            },
            totalQuotations: total
        };
    }

    /**
     * Retrieves all versions of a specific quotation number.
     */
    async getVersiones(numero: number): Promise<Cotizacion[]> {
        return this.cotizacionesRepository.find({
            where: { numero },
            order: { version: 'DESC' },
            select: ['id', 'codigo', 'version', 'estado', 'fecha_emision', 'total', 'moneda']
        });
    }
}
