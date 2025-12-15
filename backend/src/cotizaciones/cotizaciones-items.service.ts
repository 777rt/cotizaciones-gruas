import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateItemDto } from './dto';
import { Cotizacion, CotizacionItem, CotizacionHistorial, EstadoCotizacion } from './entities';
import { EquiposService } from '../modules/equipos/equipos.service';
import { ConflictException } from '@nestjs/common';
import { EquipoConfiguracion } from '../modules/equipos/entities/equipo-configuracion.entity';
import { EstadoComercialEquipo } from '../modules/equipos/entities/equipo.entity';

@Injectable()
export class CotizacionesItemsService {
    constructor(
        @InjectRepository(Cotizacion)
        private readonly cotizacionesRepository: Repository<Cotizacion>,
        @InjectRepository(CotizacionItem)
        private readonly itemsRepository: Repository<CotizacionItem>,
        @InjectRepository(CotizacionHistorial)
        private readonly historialRepository: Repository<CotizacionHistorial>,
        private readonly equiposService: EquiposService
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
        if (![EstadoCotizacion.BORRADOR, 'borrador'].includes(cotizacion.estado as any)) {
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


        // Validar Disponibilidad Comercial y Snapshot de Especificaciones
        let especificacionesFinal = dto.especificaciones;

        if (dto.equipo_id) {
            // 1. Validar Disponibilidad
            const disponible = await this.equiposService.checkEstadoComercial(dto.equipo_id);
            if (!disponible) {
                // Opción A: Bloqueo duro (throw error)
                // Opción B: Advertencia (pero permitimos agregar en draft). 
                // Según "interdependencia con inventario", el riesgo se mitiga al "reservar".
                // PERO, si el ítem ya está "COMPROMETIDO" o "NO_DISPONIBLE", deberíamos avisar.

                const equipo = await this.equiposService.findOne(dto.equipo_id);
                if (equipo.estadoComercial === 'COMPROMETIDO' || equipo.estadoComercial === 'NO_DISPONIBLE') {
                    throw new ConflictException(`El equipo seleccionado no está disponible (Estado: ${equipo.estadoComercial})`);
                }
            }

            // 2. Snapshot de ficha técnica (Interdependencia Módulo Equipos)
            // II. Estructura de la Cotización Directa -> 2.1 Identificación y Specs
            try {
                const configTecnica = await this.equiposService.getConfiguracion(dto.equipo_id);
                const equipoInfo = await this.equiposService.findOne(dto.equipo_id); // Re-fetch to get Brand/Model

                // Si no trae especificaciones manuales, usamos la ficha técnica
                if (!especificacionesFinal) {
                    const specObject = {
                        identificacion: {
                            marca: equipoInfo.marca || 'S/I',
                            modelo: equipoInfo.modelo || equipoInfo.nombre,
                            tipo: equipoInfo.tipo
                        },
                        geometria: {
                            altura_inicial: configTecnica.alturaTotal, // Valor base
                            altura_final: configTecnica.alturaTotal,   // Por defecto igual, configurable post-add si se desea
                            pluma: configTecnica.largoPluma || configTecnica.tipoPluma
                        },
                        capacidad: {
                            carga_maxima: equipoInfo.capacidadMax, // General del equipo
                            carga_punta: configTecnica.capacidadPunta
                        },
                        configuracion: {
                            base: configTecnica.base, // Empotrada, Chasis, etc
                            // Podríamos listar tramos si fuera necesario detallar "Tramos Torre"
                            detalle_montaje: 'Según ficha técnica estándar'
                        },
                        compliance: 'Cumple normativa de fabricante y NCh vigente. Manuales disponibles.'
                    };
                    // Guardamos como JSON string para flexibilidad o texto formateado si front no parsea
                    // Para "Entendimiento Humano" rápido, quizás texto formateado es mejor por ahora, 
                    // pero JSON permite que la vista de detalle pinte cuadros bonitos.
                    // Vamos por un híbrido: Texto formateado pero estructurado.

                    especificacionesFinal = `MARCA: ${specObject.identificacion.marca.toUpperCase()} | MODELO: ${specObject.identificacion.modelo.toUpperCase()}\n` +
                        `ALTURA (HSC): ${specObject.geometria.altura_inicial}m (Inicial)\n` +
                        `PLUMA: ${specObject.geometria.pluma}m | C. PUNTA: ${specObject.capacidad.carga_punta}kg\n` +
                        `CARGA MAX: ${specObject.capacidad.carga_maxima}kg\n` +
                        `MONTAJE: ${specObject.configuracion.base || 'Estándar'}\n` +
                        `NORMATIVA: ${specObject.compliance}`;
                }
            } catch (e) {
                // Si no tiene config técnica, usamos datos básicos del equipo
                const equipoInfo = await this.equiposService.findOne(dto.equipo_id);
                if (!especificacionesFinal) {
                    especificacionesFinal = `EQUIPO: ${equipoInfo.nombre}\n` +
                        `TIPO: ${equipoInfo.tipo}\n` +
                        `ALTURA MAX: ${equipoInfo.alturaMax}m\n` +
                        `CAP. MAX: ${equipoInfo.capacidadMax}kg`;
                }
            }
        }

        // Validar Disponibilidad y Specs... (código anterior omitido por brevedad en reemplazo si no toca editarlo, 
        // pero aquí necesito insertar lógica TCO justo antes de crear el objeto item)
        // Como el bloque anterior era grande, insertaré la lógica TCO antes de "const item = ..."

        // 3. Simulación Financiera TCO (Internal Profitability)
        // II. Estructura de la Cotización Directa -> 2.2 Ingeniería de Costos
        let detalleRentabilidad = null;
        let esMensual = dto.es_mensual ?? false; // Default false

        if (dto.equipo_id) {
            const eq = await this.equiposService.findOne(dto.equipo_id);
            if (eq) {
                // Si es un ítem de tipo arriendo (equipo), por defecto es mensual
                if (dto.tipo === 'equipo') {
                    esMensual = true;
                }

                // Calcular TCO Mensual Estimado
                // Depreciación lineal simple (Valor / Vida Util Meses)
                const mesesVida = eq.vidaUtilAnios * 12;
                const depreciacionMensual = mesesVida > 0 ? (Number(eq.valorAdquisicion) / mesesVida) : 0;

                // Seguros y Mantención
                const seguroMensual = Number(eq.costoSeguroAnual) / 12;
                const mantencionMensual = Number(eq.costoMantenimientoMensual);

                const costoFijoMensual = depreciacionMensual + seguroMensual;
                const costoOperacionMensual = mantencionMensual + (dto.descripcion.toLowerCase().includes('operador') ? Number(eq.costoOperadorMensual) : 0);

                const tcoMensual = costoFijoMensual + costoOperacionMensual;
                const ingresoMensual = Number(dto.precio_unitario) * (1 - (dto.descuento || 0) / 100);

                const margenMensual = ingresoMensual - tcoMensual;
                const rentabilidad = ingresoMensual > 0 ? (margenMensual / ingresoMensual) * 100 : 0;

                detalleRentabilidad = JSON.stringify({
                    tco_mensual: tcoMensual,
                    desglose: {
                        depreciacion: depreciacionMensual,
                        seguro: seguroMensual,
                        mantencion: mantencionMensual,
                        operacion: costoOperacionMensual
                    },
                    ingreso_mensual: ingresoMensual,
                    margen_estimado: margenMensual,
                    rentabilidad_porcent: rentabilidad.toFixed(2)
                });

                // Alerta de Rentabilidad (Si margen < 10% por ejemplo)
                if (esMensual && rentabilidad < 10 && ingresoMensual > 0) {
                    console.warn(`[TCO ALERT] El ítem ${dto.descripcion} tiene una rentabilidad proyectada baja (${rentabilidad.toFixed(2)}%)`);
                }
            }
        }

        // 5.2. Gestión de Cumplimiento Normativo (Auto-Compliance)
        // A. Inspecciones OCAA
        // Si el tiempo estimado > 2 años (aprox 730 días) y es un equipo mayor, sugerir/agregar inspección
        // Determinamos duración por "Plazo Entrega" o campo específico si existiera. 
        // Usaremos heurística simple: si descripción dice "Largo Plazo" o el usuario indica > 24 meses

        let complianceNote = '';
        if (dto.equipo_id) {
            // Checkeo normativo básico
            complianceNote = `\n[COMPLIANCE] Se incluye carpeta de documentación técnica y registro de mantenimiento al día.`;

            // Heurística de duración para OCAA (Revisión de 2 años)
            // Esto debería venir del input 'tiempo_estimado' de la cotización, pero aquí estamos a nivel de ítem.
            // Accedemos a la cotización padre
            if (cotizacion.tiempo_estimado_arriendo && (
                cotizacion.tiempo_estimado_arriendo.toLowerCase().includes('año') ||
                cotizacion.tiempo_estimado_arriendo.toLowerCase().includes('24 meses')
            )) {
                // Agregar nota de OCAA
                complianceNote += `\n[NOTA LEGAL] Debido a la duración del proyecto, se considera inspección OCAA obligatoria al cumplir 2 años de servicio. Costo a cargo del cliente/proyecto según normativa vigente.`;

                // Opción: Agregar costo extra automáticamente?
                // Mejor dejarlo como nota contractual por ahora.
            }

            if (especificacionesFinal && !especificacionesFinal.includes('[COMPLIANCE]')) {
                especificacionesFinal += complianceNote;
            }
        }

        const orden = dto.orden ?? ((ultimoItem?.orden || 0) + 1);

        // Crear ítem
        const item = this.itemsRepository.create({
            cotizacion: { id: dto.cotizacion_id } as any,
            equipo: dto.equipo_id ? { id: dto.equipo_id } as any : null,
            tipo: dto.tipo,
            tipo_tarifa: dto.tipo_tarifa,
            descripcion: dto.descripcion,
            especificaciones: especificacionesFinal,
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
            precio_bloqueado: false,
            es_mensual: esMensual,
            detalle_rentabilidad: detalleRentabilidad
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
        if (![EstadoCotizacion.BORRADOR, 'borrador'].includes(item.cotizacion.estado as any)) {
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
        if (![EstadoCotizacion.BORRADOR, 'borrador'].includes(item.cotizacion.estado as any)) {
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

    /**
     * Bloquear stock para items relacionados a equipos (Hard Lock)
     */
    async bloquearStockItems(items: CotizacionItem[], hardLock: boolean = true) {
        for (const item of items) {
            if (item.equipo && item.equipo.id) {
                // Delegar al servicio de equipos
                // Hard Lock = COMPROMETIDO, Soft Lock = RESERVADO
                const estado = hardLock ? EstadoComercialEquipo.COMPROMETIDO : EstadoComercialEquipo.RESERVADO;
                await this.equiposService.actualizarEstadoComercial(
                    item.equipo.id,
                    estado,
                    item.cotizacion_id // Para trackear quién bloqueó
                );
            }
        }
    }

    /**
     * Desbloquear stock (Liberar)
     */
    async desbloquearStockItems(items: CotizacionItem[]) {
        for (const item of items) {
            if (item.equipo && item.equipo.id) {
                // Liberar solo si la cotización dueña es la actual
                const eq = await this.equiposService.findOne(item.equipo.id);
                if (eq && eq.cotizacionActualId === item.cotizacion_id) {
                    await this.equiposService.actualizarEstadoComercial(
                        item.equipo.id,
                        EstadoComercialEquipo.DISPONIBLE,
                        null
                    );
                }
            }
        }
    }
}
