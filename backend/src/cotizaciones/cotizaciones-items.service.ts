import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateItemDto } from './dto';
import { Cotizacion, CotizacionItem, CotizacionHistorial } from './entities';

@Injectable()
export class CotizacionesItemsService {
    constructor(
        @InjectRepository(Cotizacion)
        private readonly cotizacionesRepository: Repository<Cotizacion>,
        @InjectRepository(CotizacionItem)
        private readonly itemsRepository: Repository<CotizacionItem>,
        @InjectRepository(CotizacionHistorial)
        private readonly historialRepository: Repository<CotizacionHistorial>
    ) { }

    /**
     * Agregar ítem a cotización
     */
    async create(dto: CreateItemDto, usuarioId: number): Promise<CotizacionItem> {
        // Validar cotización existe
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: dto.cotizacion_id }
        });

        if (!cotizacion) {
            throw new NotFoundException('Cotización no encontrada');
        }

        // Validar que se puede editar
        if (!['borrador', 'revision'].includes(cotizacion.estado)) {
            throw new BadRequestException(
                `No se pueden agregar ítems a una cotización en estado ${cotizacion.estado}`
            );
        }

        // Calcular subtotal
        const subtotal = this.calcularSubtotal(
            dto.cantidad,
            dto.precio_unitario,
            dto.descuento || 0
        );

        // Obtener siguiente orden
        const ultimoItem = await this.itemsRepository.findOne({
            where: { cotizacion_id: dto.cotizacion_id },
            order: { orden: 'DESC' }
        });

        const orden = dto.orden ?? ((ultimoItem?.orden || 0) + 1);

        // Crear ítem
        const item = this.itemsRepository.create({
            cotizacion: { id: dto.cotizacion_id } as any,
            equipo: dto.equipo_id ? { id: dto.equipo_id } as any : null,
            tipo: dto.tipo,
            tipo_tarifa: dto.tipo_tarifa,
            descripcion: dto.descripcion,
            especificaciones: dto.especificaciones,
            cantidad: dto.cantidad,
            unidad: dto.unidad,
            precio_unitario: dto.precio_unitario,
            descuento: dto.descuento || 0,
            subtotal,
            precio_base_original: dto.precio_base_original,
            precio_lista_cliente: dto.precio_lista_cliente,
            precio_minimo: dto.precio_minimo,
            motivo_ajuste: dto.motivo_ajuste,
            margen_utilidad: dto.margen_utilidad,
            orden,
            precio_bloqueado: false
        });

        const saved = await this.itemsRepository.save(item);

        // Actualizar totales de la cotización
        await this.actualizarTotales(dto.cotizacion_id);

        // Registrar en historial
        await this.registrarEnHistorial(
            dto.cotizacion_id,
            usuarioId,
            'agregar_item',
            `Ítem agregado: ${dto.descripcion}`
        );

        // Cargar relaciones
        return this.itemsRepository.findOne({
            where: { id: saved.id },
            relations: ['equipo']
        });
    }

    /**
     * Actualizar ítem
     */
    async update(id: number, dto: Partial<CreateItemDto>, usuarioId: number): Promise<CotizacionItem> {
        const item = await this.itemsRepository.findOne({
            where: { id },
            relations: ['cotizacion']
        });

        if (!item) {
            throw new NotFoundException('Ítem no encontrado');
        }

        // Validar que se puede editar
        if (!['borrador', 'revision'].includes(item.cotizacion.estado)) {
            throw new BadRequestException(
                `No se pueden modificar ítems de una cotización en estado ${item.cotizacion.estado}`
            );
        }

        // Validar que el precio no esté bloqueado
        if (item.precio_bloqueado) {
            throw new BadRequestException('El precio de este ítem está bloqueado');
        }

        // Calcular nuevo subtotal si cambian los valores
        let subtotal = item.subtotal;
        if (dto.cantidad !== undefined || dto.precio_unitario !== undefined || dto.descuento !== undefined) {
            subtotal = this.calcularSubtotal(
                dto.cantidad ?? item.cantidad,
                dto.precio_unitario ?? item.precio_unitario,
                dto.descuento ?? item.descuento
            );
        }

        // Actualizar ítem
        Object.assign(item, {
            ...dto,
            subtotal,
            cotizacion_id: undefined, // No permitir cambiar la cotización
        });

        const updated = await this.itemsRepository.save(item);

        // Actualizar totales de la cotización
        await this.actualizarTotales(item.cotizacion_id);

        // Registrar en historial
        await this.registrarEnHistorial(
            item.cotizacion_id,
            usuarioId,
            'modificar_item',
            `Ítem modificado: ${updated.descripcion}`
        );

        return this.itemsRepository.findOne({
            where: { id: updated.id },
            relations: ['equipo']
        });
    }

    /**
     * Eliminar ítem
     */
    async remove(id: number, usuarioId: number): Promise<void> {
        const item = await this.itemsRepository.findOne({
            where: { id },
            relations: ['cotizacion']
        });

        if (!item) {
            throw new NotFoundException('Ítem no encontrado');
        }

        // Validar que se puede editar
        if (!['borrador', 'revision'].includes(item.cotizacion.estado)) {
            throw new BadRequestException(
                `No se pueden eliminar ítems de una cotización en estado ${item.cotizacion.estado}`
            );
        }

        const cotizacionId = item.cotizacion_id;
        const descripcion = item.descripcion;

        // Eliminar ítem
        await this.itemsRepository.remove(item);

        // Actualizar totales de la cotización
        await this.actualizarTotales(cotizacionId);

        // Registrar en historial
        await this.registrarEnHistorial(
            cotizacionId,
            usuarioId,
            'eliminar_item',
            `Ítem eliminado: ${descripcion}`
        );
    }

    /**
     * Calcular subtotal de un ítem
     */
    private calcularSubtotal(cantidad: number, precioUnitario: number, descuento: number): number {
        if (cantidad <= 0) {
            throw new BadRequestException('La cantidad debe ser mayor a 0');
        }

        if (precioUnitario <= 0) {
            throw new BadRequestException('El precio unitario debe ser mayor a 0');
        }

        if (descuento < 0 || descuento > 100) {
            throw new BadRequestException('El descuento debe estar entre 0 y 100');
        }

        const subtotal = cantidad * precioUnitario * (1 - descuento / 100);
        return Math.round(subtotal * 100) / 100; // Redondear a 2 decimales
    }

    /**
     * Actualizar totales de la cotización
     */
    private async actualizarTotales(cotizacionId: number): Promise<void> {
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: cotizacionId },
            relations: ['items']
        });

        if (!cotizacion) {
            return;
        }

        // Calcular subtotal
        const subtotal = cotizacion.items.reduce((sum, item) => sum + Number(item.subtotal), 0);

        // Calcular IVA
        let montoIva = 0;
        if (cotizacion.requiere_factura) {
            montoIva = subtotal * (Number(cotizacion.iva) / 100);
        }

        // Calcular total
        const total = subtotal + montoIva;

        // Actualizar cotización
        cotizacion.subtotal = Math.round(subtotal * 100) / 100;
        cotizacion.total = Math.round(total * 100) / 100;

        await this.cotizacionesRepository.save(cotizacion);
    }

    /**
     * Registrar en historial
     */
    private async registrarEnHistorial(
        cotizacionId: number,
        usuarioId: number,
        accion: string,
        descripcion: string
    ): Promise<void> {
        const historial = this.historialRepository.create({
            cotizacion: { id: cotizacionId } as any,
            usuario: { id: usuarioId } as any,
            accion,
            descripcion
        });

        await this.historialRepository.save(historial);
    }

    /**
     * Reordenar ítems
     */
    async reordenar(cotizacionId: number, itemsOrden: { id: number; orden: number }[]): Promise<void> {
        for (const { id, orden } of itemsOrden) {
            await this.itemsRepository.update(id, { orden });
        }
    }
}
