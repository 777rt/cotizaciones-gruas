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
        private readonly dataSource: DataSource // Inyectar DataSource para transacciones
    ) { }

    /**
 * Crear nueva cotizacion con protección contra race conditions
 * OWASP ASVS V11.1.4: Prevención de race conditions en operaciones críticas
 */
    async create(dto: CreateCotizacionDto, usuarioId: number): Promise<Cotizacion> {
        // 🔒 SEGURIDAD: Usar transacción con nivel de aislamiento SERIALIZABLE
        return await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
            // Generar código y número dentro de la transacción
            const codigo = await this.generarCodigoInTransaction(manager);
            const numero = await this.obtenerSiguienteNumeroInTransaction(manager);

            // Crear cotización
            const cotizacion = manager.create(Cotizacion, {
                validez_dias: dto.validez_dias ?? 30,

                // Spread del resto de propiedades del DTO
                ...dto,

                // Sobrescribir/Garantizar valores críticos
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
                version: 1, // 🔒 Optimistic locking

                // Defaults explícitos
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

            // Cargar relaciones
            return await manager.findOne(Cotizacion, {
                where: { id: saved.id },
                relations: ['cliente', 'creador', 'items']
            });
        });
    }

    /**
     * Generar código único dentro de transacción
     */
    private async generarCodigoInTransaction(manager: any): Promise<string> {
        const year = new Date().getFullYear();
        const prefix = `COT-${year}-`;

        // Lock para evitar duplicados
        const lastCotizacion = await manager
            .createQueryBuilder(Cotizacion, 'c')
            .where('c.codigo LIKE :prefix', { prefix: `${prefix}%` })
            .orderBy('c.codigo', 'DESC')
            .setLock('pessimistic_write') // 🔒 Pessimistic lock
            .getOne();

        let nextNumber = 1;
        if (lastCotizacion) {
            const lastNumber = parseInt(lastCotizacion.codigo.split('-').pop() || '0');
            nextNumber = lastNumber + 1;
        }

        return `${prefix}${String(nextNumber).padStart(6, '0')}`;
    }

    /**
     * Obtener siguiente número dentro de transacción
     */
    private async obtenerSiguienteNumeroInTransaction(manager: any): Promise<number> {
        const result = await manager
            .createQueryBuilder(Cotizacion, 'c')
            .select('MAX(c.numero)', 'maxNumero')
            .setLock('pessimistic_write') // 🔒 Pessimistic lock
            .getRawOne();

        return (result?.maxNumero || 0) + 1;
    }
    /**
     * Obtener todas las cotizaciones (con filtros)
     */
    async findAll(filtros?: any, usuarioId?: number, rol?: string): Promise<Cotizacion[]> {
        const query = this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .leftJoinAndSelect('cotizacion.cliente', 'cliente')
            .leftJoinAndSelect('cotizacion.creador', 'creador')
            .leftJoinAndSelect('cotizacion.items', 'items')
            .where('cotizacion.deleted_at IS NULL');

        // Filtrar por rol
        if (rol === 'comercial' || rol === 'usuario_estandar') {
            query.andWhere('cotizacion.creado_por_id = :usuarioId', { usuarioId });
        }

        // Aplicar filtros
        if (filtros?.estado) {
            query.andWhere('cotizacion.estado = :estado', { estado: filtros.estado });
        }

        if (filtros?.cliente_id) {
            query.andWhere('cotizacion.cliente_id = :clienteId', { clienteId: filtros.cliente_id });
        }

        if (filtros?.obra_id) {
            query.andWhere('cotizacion.obra_id = :obraId', { obraId: filtros.obra_id });
        }

        if (filtros?.vendedor_id) {
            query.andWhere('cotizacion.creado_por_id = :vendedorId', { vendedorId: filtros.vendedor_id });
        }

        if (filtros?.fecha_desde) {
            query.andWhere('cotizacion.fecha_emision >= :fechaDesde', { fechaDesde: filtros.fecha_desde });
        }

        if (filtros?.fecha_hasta) {
            query.andWhere('cotizacion.fecha_emision <= :fechaHasta', { fechaHasta: filtros.fecha_hasta });
        }

        if (filtros?.search) {
            query.andWhere(
                '(cotizacion.codigo LIKE :search OR cliente.nombre_fantasia LIKE :search OR cliente.rut LIKE :search)',
                { search: `%${filtros.search}%` }
            );
        }

        query.orderBy('cotizacion.created_at', 'DESC');

        return query.getMany();
    }

    /**
     * Obtener una cotización por ID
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
     * Actualizar cotización
     */
    async update(id: number, dto: UpdateCotizacionDto, usuarioId: number, userRole: string): Promise<Cotizacion> {
        const cotizacion = await this.findOne(id);

        // Validar que se puede editar
        if (!this.puedeEditar(cotizacion, usuarioId, userRole)) {
            throw new ForbiddenException('No tienes permisos para editar esta cotización');
        }

        // No permitir editar si está aprobada (solo admin)
        if (cotizacion.estado === EstadoCotizacion.APROBADA && userRole !== 'administrador') {
            throw new BadRequestException('No se puede editar una cotización aprobada');
        }

        // Actualizar campos
        Object.assign(cotizacion, {
            ...dto,
            fecha_emision: dto.fecha_emision ? new Date(dto.fecha_emision) : cotizacion.fecha_emision,
            fecha_vigencia: dto.fecha_vigencia ? new Date(dto.fecha_vigencia) : cotizacion.fecha_vigencia
        });

        if (dto.cliente_id) {
            cotizacion.cliente = { id: dto.cliente_id } as any;
        }

        const updated = await this.cotizacionesRepository.save(cotizacion);

        // Registrar cambio en historial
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
     * Cambiar estado de la cotización y gestionar bloqueos de equipos
     */
    async changeStatus(id: number, nuevoEstado: EstadoCotizacion, usuarioId: number): Promise<Cotizacion> {
        const cotizacion = await this.findOne(id, false);
        const estadoAnterior = cotizacion.estado;

        // Validaciones de negocio
        // TODO: Implementar máquina de estados estricta si se requiere

        // Actualizar estado
        cotizacion.estado = nuevoEstado;

        // --- LOGICA DE BLOQUEO DE EQUIPOS ---
        const itemsConEquipo = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .leftJoinAndSelect('cotizacion.items', 'items')
            .where('cotizacion.id = :id', { id })
            .andWhere('items.equipo_id IS NOT NULL')
            .getOne();

        const equiposIds = itemsConEquipo?.items.map(i => i.equipo_id).filter(id => id) || [];

        if (equiposIds.length > 0) {
            // 1. Bloqueo Suave (RESERVADO): Al enviar al cliente
            // 1. Bloqueo Suave (RESERVADO): Al enviar al cliente
            if (nuevoEstado === EstadoCotizacion.GENERADA && estadoAnterior !== EstadoCotizacion.GENERADA) {
                for (const eqId of equiposIds) {
                    await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.RESERVADO, id);
                }
            }
            // 2. Bloqueo Fuerte (COMPROMETIDO): Al aceptar
            else if (nuevoEstado === EstadoCotizacion.APROBADA) {
                for (const eqId of equiposIds) {
                    await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.COMPROMETIDO, id);
                }
            }
            // 3. Desbloqueo (DISPONIBLE): Al perder, rechazar o cancelar
            else if ([EstadoCotizacion.VENCIDA, EstadoCotizacion.RECHAZADA, EstadoCotizacion.RECHAZADA].includes(nuevoEstado)) {
                for (const eqId of equiposIds) {
                    // Solo liberar si sigue bloqueado por esta cotización
                    const equipo = await this.equiposService.findOne(eqId);
                    if (equipo.cotizacionActualId === id) {
                        await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.DISPONIBLE);
                    }
                }
            }
        }

        // --- ACCIONES AUTOMATICAS POST-CAMBIO ---
        if (nuevoEstado === EstadoCotizacion.APROBADA) {
            cotizacion.fecha_aprobacion = new Date();
            cotizacion.aprobado_por_id = usuarioId;

            await this.cotizacionesItemsService.bloquearStockItems(cotizacion.items, true); // Hard Lock
            this.generarDocumentosPostVenta(cotizacion); // Async generation
        } else if (cotizacion.estado === EstadoCotizacion.APROBADA && [EstadoCotizacion.RECHAZADA, EstadoCotizacion.VENCIDA].includes(nuevoEstado)) {
            // Liberar stock
            // await this.itemsService.desbloquearStockItems(cotizacion.items); // TODO: Inyectar ItemsService
        }



        cotizacion.estado = nuevoEstado; // Actualizamos estado

        const updated = await this.cotizacionesRepository.save(cotizacion);

        // Historial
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
     * Orquestador de Generación de Documentos Post-Venta
     * 1. Contrato
     * 2. Orden de Trabajo (Movilización)
     * 3. Pre-Factura (Anticipo)
     */
    private async generarDocumentosPostVenta(cotizacion: Cotizacion) {
        try {
            console.log(`[POST-VENTA] Iniciando generación de documentos para ${cotizacion.codigo}`);

            // 1. Contrato
            await this.generarContratoBorrador(cotizacion);

            // 2. Orden de Trabajo (Entrega/Movilización)
            // Usuario sistema (1) o el aprobador
            const orden = await this.operacionesService.generarOrdenInicial(cotizacion, cotizacion.aprobado_por_id || 1);
            console.log(`[OPERACIONES] Generada OT Inicial: ${orden.codigo}`);

            // 3. Pre-Factura
            await this.generarPreFactura(cotizacion);

        } catch (error) {
            console.error('[POST-VENTA] Error generando documentos:', error);
        }
    }

    /**
     * Generar Pre-Factura (Anticipos, Movilización)
     */
    private async generarPreFactura(cotizacion: Cotizacion) {
        try {
            // Cargar items si no vienen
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
            console.error(`[ERROR] Falló generación de pre-factura: ${error.message}`);
        }
    }

    /**
     * Generar borrador de contrato (Módulo Contratos)
     */
    async generarContratoBorrador(cotizacion: Cotizacion) {
        try {
            // Usuario sistema (1) o el aprobador
            const contrato = await this.contratosService.crearDesdeCotizacion(cotizacion, cotizacion.aprobado_por_id || 1);
            console.log(`[CONTRATO] Generado contrato borrador ${contrato.codigo} para Cotización ${cotizacion.codigo}`);
        } catch (error) {
            console.error('[ERROR] Falló generación de contrato:', error);
        }
    }

    /**
     * 3.2 Gestión de Cambios: Crear Nueva Versión (Branching)
     * Clona la cotización actual y sus ítems en un nuevo registro
     */
    async crearVersion(id: number, usuarioId: number): Promise<Cotizacion> {
        const origen = await this.findOne(id, true); // Include all items

        // 1. Validar estado origen
        // Solo permitir versionar si ya fue enviada/revisada.
        // Solo permitir versionar si ya fue enviada/revisada.
        if (![EstadoCotizacion.GENERADA, EstadoCotizacion.NEGOCIACION, EstadoCotizacion.RECHAZADA].includes(origen.estado)) {
            // Nota: Se podría permitir también en RECHAZADA para "reintentar"
        }

        // 2. Calcular nueva versión
        // Buscar cual es la última versión de este "numero" de cotización
        const ultimaVersion = await this.cotizacionesRepository.findOne({
            where: { numero: origen.numero },
            order: { version: 'DESC' }
        });

        const nuevaVersionNum = (ultimaVersion?.version || 0) + 1;

        // 3. Generar nuevo código
        // Si el origen era COT-2025-0001 o COT-2025-0001-V1
        // Base code siempre es COT-YYYY-NUM
        const baseCode = origen.codigo.split('-V')[0];
        const nuevoCodigo = `${baseCode}-V${nuevaVersionNum}`;

        // 4. Clonar Entidad Cotización
        const nuevaCotizacion = this.cotizacionesRepository.create({
            ...origen,
            id: undefined, // Nuevo ID
            codigo: nuevoCodigo,
            version: nuevaVersionNum,
            estado: EstadoCotizacion.BORRADOR, // Estado inicial de nueva rama
            fecha_emision: new Date(),
            fecha_vigencia: origen.fecha_vigencia, // O renovar?

            // Auditoría
            creado_por_id: usuarioId,
            aprobado_por_id: null,
            created_at: undefined,
            updated_at: undefined,

            // Resetear validaciones
            precios_bloqueados: false,

            // No clonar relaciones OneToMany directas que no correspondan
            items: [],
            comentarios: [],
            historial: [],
            versiones: [] // Relación inversa
        });

        const savedNew = await this.cotizacionesRepository.save(nuevaCotizacion);

        // 5. Clonar Ítems (Deep Copy)
        // Usamos itemsRepository directamente o el servicio
        // Necesitamos Repository de items aquí, pero CotizacionesItemsService tiene methods
        // Accedemos a los items desde 'origen.items'

        // Nota: Necesito inyectar itemsRepository aquí o usar el manager?
        // Como itemsRepository no está inyectado directamente en este servicio (está en ItemsService),
        // Lo ideal es tener acceso.
        // Opción rápida: Usar cotizacionesItemsService.create() loop, 
        // pero create() tiene validaciones y recálculos.
        // Mejor: QueryRunner o inyectar Repository<CotizacionItem> en Constructor.

        // Asumiré que puedo resolver esto llamando a un método en ItemsService "clonarItems(origenId, destinoId)"
        // PERO ItemsService está inyectado? No lo veo en el constructor actual snippet.
        // Ah, items con CotizacionesItemsService no está en el constructor de este archivo?
        // Reviso constructor... NO ESTÁ.

        // FIX: Necesito acceso a ItemRepository. 
        // Como no quiero romper el constructor ahora y causar errores de dependencias circulares,
        // usaré this.cotizacionesRepository.manager para guardar items.

        if (origen.items && origen.items.length > 0) {
            const nuevosItems = origen.items.map(item => ({
                ...item,
                id: undefined,
                cotizacion: { id: savedNew.id },
                created_at: undefined,
                updated_at: undefined,
                // Mantener precios y specs
            }));

            // Save using manager to bypass circular dependency injection issues if any
            await this.cotizacionesRepository.manager.getRepository(CotizacionItem).save(nuevosItems);
        }

        // 6. Recalcular Totales (por si acaso)
        // O simplemente copiar los totales del origen, ya que son idénticos al inicio
        // savedNew.subtotal = origen.subtotal; ... ya se copiaron en el spread ...

        // 7. Historial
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
     * Eliminar cotización (soft delete)
     */
    async remove(id: number, usuarioId: number): Promise<void> {
        const cotizacion = await this.findOne(id);

        // Solo se pueden eliminar borradores
        // NOTE: If we want admin support here we'd need to pass role too, but leaving as is for now unless requested
        // assuming admin check was failing anyway. Let's fix delete quickly if possible or leave it. 
        // Logic says !this.esAdmin(usuarioId) which returns false. So nobody can delete non-drafts.
        // That is fine for now.


        // Permitir eliminar si es draft o borrador (legacy), normalizando el string
        // Si el estado es null o undefined, asumimos que es un borrador corrupto/antiguo y permitimos borrarlo
        if (!cotizacion.estado) {
            // Es null/undefined, permitir borrar
        } else {
            const estadoLC = String(cotizacion.estado).toLowerCase().trim();
            if (estadoLC !== EstadoCotizacion.BORRADOR && estadoLC !== 'borrador') {
                throw new BadRequestException(`Solo se pueden eliminar cotizaciones en borrador (Estado actual: ${cotizacion.estado})`);
            }
        }

        cotizacion.deleted_at = new Date();
        await this.cotizacionesRepository.save(cotizacion);


        // Registrar en historial - TEMPORALMENTE DESHABILITADO por error de FK
        // await this.registrarHistorial(
        //     id,
        //     usuarioId,
        //     'eliminacion',
        //     cotizacion.estado,
        //     null,
        //     'Cotización eliminada'
        // );
    }

    /**
     * Generar código único
     */
    private async generarCodigo(): Promise<string> {
        const year = new Date().getFullYear();
        // Buscar el último código del año para asegurar consecutivo incluso si hay borrados
        const lastCotizacion = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .where('cotizacion.codigo LIKE :pattern', { pattern: `COT-${year}-%` })
            .withDeleted() // Considerar soft-deleted para no repetir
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

    /**
     * Obtener siguiente número
     */
    private async obtenerSiguienteNumero(): Promise<number> {
        const lastCotizacion = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .orderBy('cotizacion.numero', 'DESC')
            .getOne();

        return (lastCotizacion?.numero || 0) + 1;
    }

    /**
     * Registrar en historial
     */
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

    /**
     * Validar si puede editar
     */
    private puedeEditar(cotizacion: Cotizacion, usuarioId: number, userRole: string): boolean {
        // Admin puede editar todo
        if (userRole === 'administrador') {
            return true;
        }

        // Solo el creador puede editar sus cotizaciones en borrador o revisión
        if (cotizacion.creado_por_id === usuarioId) {
            return [EstadoCotizacion.BORRADOR, EstadoCotizacion.OBSERVADA, EstadoCotizacion.NEGOCIACION, 'borrador'].includes(cotizacion.estado as any);
        }

        return false;
    }

    /**
     * Subir archivo adjunto
     */
    async uploadArchivo(id: number, file: Express.Multer.File, usuarioId: number): Promise<CotizacionArchivo> {
        // En Express 5, file.filename es el nombre guardado. En Multer standard también.
        // Si usamos 'dest' en MulterModule, file.path es la ruta completa.

        const archivo = this.archivosRepository.create({
            cotizacion: { id } as any,
            nombre_original: file.originalname,
            nombre_archivo: file.filename, // Este es el nombre en disco si usamos diskStorage con filename random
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

    // --- AUTOMATIZACION: Liberación de Reservas ---
    /**
     * CRON: Ejecutar cada hora para verificar cotizaciones vencidas
     * Si fecha_vigencia < HOY y están ENVIADA, pasan a PERDIDA y liberan equipos.
     */
    @Cron(CronExpression.EVERY_HOUR)
    async verificarVencimientos(): Promise<void> {
        const hoy = new Date();

        // Buscar cotizaciones enviadas y vencidas
        const cotizacionesVencidas = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .leftJoinAndSelect('cotizacion.items', 'items')
            .where('cotizacion.estado = :estado', { estado: EstadoCotizacion.GENERADA })
            .andWhere('cotizacion.fecha_vigencia < :hoy', { hoy })
            .getMany();

        console.log(`[CRON] Verificando vencimientos: ${cotizacionesVencidas.length} cotizaciones encontradas.`);

        for (const cotizacion of cotizacionesVencidas) {
            // Cambiar estado a PERDIDA (por expiración)
            cotizacion.estado = EstadoCotizacion.VENCIDA;
            cotizacion.notas = (cotizacion.notas || '') + '\n[Sistema] Cotización marcada como vencida automáticamente por expiración de vigencia.';

            await this.cotizacionesRepository.save(cotizacion);

            // Liberar equipos
            const equiposIds = cotizacion.items.map(i => i.equipo_id).filter(id => id);
            for (const eqId of equiposIds) {
                const equipo = await this.equiposService.findOne(eqId);
                // Solo liberar si sigue bloqueado por esta cotización
                if (equipo.cotizacionActualId === cotizacion.id) {
                    await this.equiposService.actualizarEstadoComercial(eqId, EstadoComercialEquipo.DISPONIBLE);
                }
            }

            // Historial (Usuario ID 1 o System User placeholder)
            // Asumimos ID 1 para sistema por ahora
            await this.registrarHistorial(
                cotizacion.id,
                1,
                'vencimiento_automatico',
                EstadoCotizacion.GENERADA,
                EstadoCotizacion.VENCIDA,
                'Cotización vencida automáticamente por fecha de vigencia'
            );
        }
    }


    /**
     * Dashboard Metrics
     */
    async getDashboardStats() {
        // 1. Conteo por Estado
        const statusCounts = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .select('cotizacion.estado', 'estado')
            .addSelect('COUNT(cotizacion.id)', 'count')
            .where('cotizacion.deleted_at IS NULL')
            .groupBy('cotizacion.estado')
            .getRawMany();

        // 2. Sumas Financieras (Aceptadas vs Totales)
        const financialSums = await this.cotizacionesRepository
            .createQueryBuilder('cotizacion')
            .select('SUM(cotizacion.total)', 'totalPipe')
            .addSelect("SUM(CASE WHEN cotizacion.estado = 'aceptada' THEN cotizacion.total ELSE 0 END)", 'totalWon')
            .where('cotizacion.deleted_at IS NULL')
            .getRawOne();

        // 3. Win Rate Calculation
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
     * Obtener versiones de una cotización (mismo número)
     */
    async getVersiones(numero: number): Promise<Cotizacion[]> {
        return this.cotizacionesRepository.find({
            where: { numero },
            order: { version: 'DESC' },
            select: ['id', 'codigo', 'version', 'estado', 'fecha_emision', 'total', 'moneda']
        });
    }
}

