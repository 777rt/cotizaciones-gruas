import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AprobarCotizacionDto, RechazarCotizacionDto, DevolverRevisionDto } from './dto';
import {
    Cotizacion,
    CotizacionItem,
    CotizacionHistorial,
    CotizacionVersion,
    CotizacionComentario,
    TipoComentario,
    EstadoCotizacion
} from './entities';

@Injectable()
export class CotizacionesEstadosService {
    constructor(
        @InjectRepository(Cotizacion)
        private readonly cotizacionesRepository: Repository<Cotizacion>,
        @InjectRepository(CotizacionItem)
        private readonly itemsRepository: Repository<CotizacionItem>,
        @InjectRepository(CotizacionHistorial)
        private readonly historialRepository: Repository<CotizacionHistorial>,
        @InjectRepository(CotizacionVersion)
        private readonly versionesRepository: Repository<CotizacionVersion>,
        @InjectRepository(CotizacionComentario)
        private readonly comentariosRepository: Repository<CotizacionComentario>,
        private readonly dataSource: DataSource
    ) { }

    /**
     * Enviar a aprobación
     */
    async enviarAAprobacion(cotizacionId: number, usuarioId: number): Promise<void> {
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: cotizacionId },
            relations: ['items']
        });

        if (!cotizacion) {
            throw new NotFoundException('Cotización no encontrada');
        }

        // Validar estado - usar enum o valores válidos
        if (cotizacion.estado !== EstadoCotizacion.BORRADOR &&
            cotizacion.estado !== EstadoCotizacion.NEGOCIACION &&
            cotizacion.estado !== EstadoCotizacion.OBSERVADA) {
            throw new BadRequestException(
                `No se puede enviar a aprobación una cotización en estado ${cotizacion.estado}`
            );
        }

        // Validar que tenga ítems
        if (!cotizacion.items || cotizacion.items.length === 0) {
            throw new BadRequestException('La cotización debe tener al menos un ítem');
        }

        // Cambiar estado
        cotizacion.estado = EstadoCotizacion.GENERADA;
        await this.cotizacionesRepository.save(cotizacion);

        // Registrar en historial
        await this.registrarHistorial(
            cotizacionId,
            usuarioId,
            'envio_aprobacion',
            cotizacion.estado,
            EstadoCotizacion.GENERADA,
            'Cotización enviada a aprobación'
        );

        // Crear versión
        await this.crearVersion(cotizacionId, usuarioId, 'Enviada a aprobación');
    }

    /**
     * Aprobar cotización
     */
    async aprobar(
        cotizacionId: number,
        usuarioId: number,
        dto: AprobarCotizacionDto
    ): Promise<void> {
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: cotizacionId },
            relations: ['items']
        });

        if (!cotizacion) {
            throw new NotFoundException('Cotización no encontrada');
        }

        // Validar estado
        if (cotizacion.estado !== EstadoCotizacion.GENERADA && cotizacion.estado !== EstadoCotizacion.VALIDADA_TECNICA) {
            throw new BadRequestException(
                `No se puede aprobar una cotización en estado ${cotizacion.estado}`
            );
        }

        // Usar transacción
        await this.dataSource.transaction(async (manager) => {
            // 1. Actualizar cotización
            cotizacion.estado = EstadoCotizacion.APROBADA;
            cotizacion.aprobador = { id: usuarioId } as any;
            cotizacion.fecha_aprobacion = new Date();
            cotizacion.precios_bloqueados = true;
            cotizacion.fecha_bloqueo_precios = new Date();
            await manager.save(cotizacion);

            // 2. Bloquear precios de ítems
            await manager
                .createQueryBuilder()
                .update(CotizacionItem)
                .set({
                    precio_bloqueado: true,
                    fecha_bloqueo: new Date()
                })
                .where('cotizacion_id = :cotizacionId', { cotizacionId })
                .execute();

            // 3. Si tiene obra, actualizar estado de obra
            if (cotizacion.obra_id) {
                // Verificar si la obra existe y está en estado 'cotizado'
                const obra = await manager.query(
                    'SELECT estado FROM proyectos WHERE id = ?',
                    [cotizacion.obra_id]
                );

                if (obra && obra[0]?.estado === 'cotizado') {
                    await manager.query(
                        'UPDATE proyectos SET estado = ?, presupuesto_aprobado = ?, fecha_inicio = NOW() WHERE id = ?',
                        ['abierta', cotizacion.total, cotizacion.obra_id]
                    );

                    // Registrar en historial del proyecto
                    await manager.query(
                        `INSERT INTO proyecto_historial (proyecto_id, evento, estado_anterior, estado_nuevo, descripcion, cotizacion_id, realizado_por)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [
                            cotizacion.obra_id,
                            'cotizacion_aprobada',
                            'cotizado',
                            'abierta',
                            `Cotización ${cotizacion.codigo} aprobada. Proyecto abierto.`,
                            cotizacionId,
                            usuarioId
                        ]
                    );
                }
            }

            // 4. Registrar en historial
            const historial = manager.create(CotizacionHistorial, {
                cotizacion_id: cotizacionId,
                usuario_id: usuarioId,
                accion: 'aprobacion',
                estado_anterior: EstadoCotizacion.GENERADA,
                estado_nuevo: EstadoCotizacion.APROBADA,
                descripcion: dto.comentario || 'Cotización aprobada'
            });
            await manager.save(historial);

            // 5. Crear versión
            const snapshot = JSON.stringify({
                ...cotizacion,
                items: cotizacion.items
            });

            const ultimaVersion = await manager.findOne(CotizacionVersion, {
                where: { cotizacion_id: cotizacionId },
                order: { numero_version: 'DESC' }
            });

            const version = manager.create(CotizacionVersion, {
                cotizacion_id: cotizacionId,
                numero_version: (ultimaVersion?.numero_version || 0) + 1,
                snapshot,
                motivo: 'Aprobación',
                creado_por_id: usuarioId
            });
            await manager.save(version);

            // 6. Agregar comentario si existe
            if (dto.comentario) {
                const comentario = manager.create(CotizacionComentario, {
                    cotizacion_id: cotizacionId,
                    usuario_id: usuarioId,
                    tipo: TipoComentario.APROBACION,
                    comentario: dto.comentario,
                    es_importante: true,
                    es_interno: false
                });
                await manager.save(comentario);
            }
        });
    }

    /**
     * Rechazar cotización
     */
    async rechazar(
        cotizacionId: number,
        usuarioId: number,
        dto: RechazarCotizacionDto
    ): Promise<void> {
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: cotizacionId }
        });

        if (!cotizacion) {
            throw new NotFoundException('Cotización no encontrada');
        }

        // Validar estado
        if (cotizacion.estado !== EstadoCotizacion.GENERADA && cotizacion.estado !== EstadoCotizacion.NEGOCIACION) {
            throw new BadRequestException(
                `No se puede rechazar una cotización en estado ${cotizacion.estado}`
            );
        }

        await this.dataSource.transaction(async (manager) => {
            // 1. Actualizar estado
            cotizacion.estado = EstadoCotizacion.RECHAZADA;
            await manager.save(cotizacion);

            // 2. Registrar en historial
            const historial = manager.create(CotizacionHistorial, {
                cotizacion_id: cotizacionId,
                usuario_id: usuarioId,
                accion: 'rechazo',
                estado_anterior: EstadoCotizacion.GENERADA,
                estado_nuevo: EstadoCotizacion.RECHAZADA,
                descripcion: `Rechazada: ${dto.motivo}`,
                cambios: JSON.stringify({ motivo: dto.motivo, comentario: dto.comentario })
            });
            await manager.save(historial);

            // 3. Agregar comentario
            const comentario = manager.create(CotizacionComentario, {
                cotizacion_id: cotizacionId,
                usuario_id: usuarioId,
                tipo: TipoComentario.RECHAZO,
                comentario: `**Motivo:** ${dto.motivo}\n\n${dto.comentario}`,
                es_importante: true,
                es_interno: false
            });
            await manager.save(comentario);
        });
    }

    /**
     * Devolver para revisión
     */
    async devolverParaRevision(
        cotizacionId: number,
        usuarioId: number,
        dto: DevolverRevisionDto
    ): Promise<void> {
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: cotizacionId }
        });

        if (!cotizacion) {
            throw new NotFoundException('Cotización no encontrada');
        }

        // Validar estado
        if (cotizacion.estado !== EstadoCotizacion.GENERADA && cotizacion.estado !== EstadoCotizacion.VALIDADA_TECNICA) {
            throw new BadRequestException(
                `No se puede devolver una cotización en estado ${cotizacion.estado}`
            );
        }

        await this.dataSource.transaction(async (manager) => {
            // 1. Actualizar estado
            cotizacion.estado = EstadoCotizacion.NEGOCIACION;
            await manager.save(cotizacion);

            // 2. Registrar en historial
            const historial = manager.create(CotizacionHistorial, {
                cotizacion_id: cotizacionId,
                usuario_id: usuarioId,
                accion: 'devolucion_revision',
                estado_anterior: EstadoCotizacion.GENERADA,
                estado_nuevo: EstadoCotizacion.NEGOCIACION,
                descripcion: `Devuelta para revisión: ${dto.motivo}`
            });
            await manager.save(historial);

            // 3. Agregar comentario
            const comentario = manager.create(CotizacionComentario, {
                cotizacion_id: cotizacionId,
                usuario_id: usuarioId,
                tipo: TipoComentario.REVISION,
                comentario: `**Requiere revisión:** ${dto.motivo}\n\n${dto.comentario || ''}`,
                es_importante: true,
                es_interno: false
            });
            await manager.save(comentario);
        });
    }

    /**
     * Registrar en historial
     */
    private async registrarHistorial(
        cotizacionId: number,
        usuarioId: number,
        accion: string,
        estadoAnterior: string,
        estadoNuevo: string,
        descripcion: string
    ): Promise<void> {
        const historial = this.historialRepository.create({
            cotizacion: { id: cotizacionId } as any,
            usuario: { id: usuarioId } as any,
            accion,
            estado_anterior: estadoAnterior,
            estado_nuevo: estadoNuevo,
            descripcion
        });

        await this.historialRepository.save(historial);
    }

    /**
     * Crear versión
     */
    private async crearVersion(
        cotizacionId: number,
        usuarioId: number,
        motivo: string
    ): Promise<void> {
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: cotizacionId },
            relations: ['items']
        });

        const ultimaVersion = await this.versionesRepository.findOne({
            where: { cotizacion_id: cotizacionId },
            order: { numero_version: 'DESC' }
        });

        const version = this.versionesRepository.create({
            cotizacion: { id: cotizacionId } as any,
            numero_version: (ultimaVersion?.numero_version || 0) + 1,
            snapshot: JSON.stringify(cotizacion),
            motivo,
            creador: { id: usuarioId } as any
        });

        await this.versionesRepository.save(version);
    }
}

