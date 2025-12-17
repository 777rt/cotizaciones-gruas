import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, IsNull, LessThanOrEqual, MoreThanOrEqual, Between } from 'typeorm';
import { Equipo, EstadoEquipo, EstadoComercialEquipo } from './entities/equipo.entity';
import { EquipoConfiguracion } from './entities/equipo-configuracion.entity';
import { CreateEquipoDto } from './dtos/create-equipo.dto';
import { UpdateEquipoDto } from './dtos/update-equipo.dto';
import { CreateConfiguracionEquipoDto } from './dtos/create-configuracion-equipo.dto';
import { UpdateConfiguracionEquipoDto } from './dtos/update-configuracion-equipo.dto';
import { EquipoMantenimiento } from './entities/equipo-mantenimiento.entity';
import { CreateMantenimientoDto } from './dtos/create-mantenimiento.dto';
import { UpdateMantenimientoDto } from './dtos/update-mantenimiento.dto';
import { User } from '../users/user.entity';
import { EquipoUbicacion, TipoUbicacion } from './entities/equipo-ubicacion.entity';
import { EquipoEvento, TipoEvento } from './entities/equipo-evento.entity';
import { MovimientoEquipo, EstadoMovimiento } from './entities/movimiento-equipo.entity';
import { EquipoReserva, EstadoReserva } from './entities/equipo-reserva.entity';
import { CreateUbicacionDto } from './dtos/create-ubicacion.dto';
import { CreateMovimientoDto } from './dtos/create-movimiento.dto';
import { UpdateMovimientoEstadoDto } from './dtos/update-movimiento-estado.dto';
import { CreateReservaDto } from './dtos/create-reserva.dto';

@Injectable()
export class EquiposService {
  constructor(
    @InjectRepository(Equipo)
    private readonly equipoRepository: Repository<Equipo>,
    @InjectRepository(EquipoConfiguracion)
    private readonly configuracionRepository: Repository<EquipoConfiguracion>,
    @InjectRepository(EquipoMantenimiento)
    private readonly mantenimientoRepository: Repository<EquipoMantenimiento>,
    @InjectRepository(EquipoUbicacion)
    private readonly ubicacionRepository: Repository<EquipoUbicacion>,
    @InjectRepository(EquipoEvento)
    private readonly eventoRepository: Repository<EquipoEvento>,
    @InjectRepository(MovimientoEquipo)
    private readonly movimientoRepository: Repository<MovimientoEquipo>,
    @InjectRepository(EquipoReserva)
    private readonly reservaRepository: Repository<EquipoReserva>,
    private readonly dataSource: DataSource,
  ) { }

  // ... métodos existentes ...

  // Nuevos métodos para configuración técnica

  async createConfiguracion(equipoId: number, dto: CreateConfiguracionEquipoDto): Promise<EquipoConfiguracion> {
    const equipo = await this.findOne(equipoId);

    // Verificar si ya tiene configuración (Relación 1:1)
    const existing = await this.getConfiguracion(equipoId).catch(() => null);
    if (existing) {
      throw new ConflictException('Este equipo ya tiene una configuración técnica asignada');
    }

    const resumen = this.generarResumenTecnico(dto);

    const configuracion = this.configuracionRepository.create({
      ...dto,
      equipoId: equipo.id,
      resumen
    });

    return this.configuracionRepository.save(configuracion);
  }

  async getConfiguracion(equipoId: number): Promise<EquipoConfiguracion> {
    const configuracion = await this.configuracionRepository.findOne({
      where: { equipoId }
    });

    if (!configuracion) {
      throw new NotFoundException('Configuración técnica no encontrada para este equipo');
    }

    return configuracion;
  }

  async updateConfiguracion(equipoId: number, dto: UpdateConfiguracionEquipoDto): Promise<EquipoConfiguracion> {
    const configuracion = await this.getConfiguracion(equipoId);

    // Actualizar campos
    Object.assign(configuracion, dto);

    // Regenerar resumen si cambian datos relevantes
    // Fusionamos con los datos existentes para tener el objeto completo
    const fullData = { ...configuracion, ...dto };
    configuracion.resumen = this.generarResumenTecnico(fullData as CreateConfiguracionEquipoDto);

    return this.configuracionRepository.save(configuracion);
  }

  async deleteConfiguracion(equipoId: number): Promise<void> {
    const configuracion = await this.getConfiguracion(equipoId);
    await this.configuracionRepository.remove(configuracion);
  }

  private generarResumenTecnico(data: CreateConfiguracionEquipoDto): string {
    const secciones = data.seccionesTorre?.length || 0;
    return `${data.tipoPluma} | H.Total: ${data.alturaTotal}m | Base: ${data.base} | Secciones: ${secciones} | Contrapeso: ${data.contrapeso}T`;
  }

  async create(createEquipoDto: CreateEquipoDto, user: any): Promise<Equipo> {
    // Verificar duplicados por nombre
    const existing = await this.equipoRepository.findOne({
      where: { nombre: createEquipoDto.nombre }
    });
    if (existing) {
      throw new ConflictException('Ya existe un equipo con ese nombre');
    }

    // Crear el equipo con referencia al usuario por ID
    // El objeto user del JWT solo contiene { userId, id, email, rol, nombre_usuario }
    const equipo = this.equipoRepository.create({
      ...createEquipoDto,
      creadoPor: { id: user.id } as User,
      actualizadoPor: { id: user.id } as User,
    });

    const saved = await this.equipoRepository.save(equipo);
    return this.findOne(saved.id);
  }

  async findAll(page: number = 1, limit: number = 10, search?: string, tipo?: string, estado?: string): Promise<{ data: Equipo[]; total: number }> {
    const skip = (page - 1) * limit;

    const queryBuilder = this.equipoRepository
      .createQueryBuilder('equipo')
      .leftJoinAndSelect('equipo.creadoPor', 'creadoPor')
      .leftJoinAndSelect('equipo.actualizadoPor', 'actualizadoPor')
      .orderBy('equipo.createdAt', 'DESC');

    if (search) {
      queryBuilder.andWhere(
        '(equipo.nombre LIKE :search OR equipo.descripcion LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (tipo) {
      queryBuilder.andWhere('equipo.tipo = :tipo', { tipo });
    }

    if (estado) {
      queryBuilder.andWhere('equipo.estado = :estado', { estado });
    }

    const [data, total] = await queryBuilder.skip(skip).take(limit).getManyAndCount();
    return { data, total };
  }

  async findOne(id: number): Promise<Equipo> {
    const equipo = await this.equipoRepository.findOne({
      where: { id },
      relations: ['creadoPor', 'actualizadoPor'],
    });

    if (!equipo) {
      throw new NotFoundException('Equipo no encontrado');
    }

    return equipo;
  }

  async update(id: number, updateEquipoDto: UpdateEquipoDto, user: any): Promise<Equipo> {
    const equipo = await this.findOne(id);

    // Si se cambia el nombre, verificar duplicados
    if (updateEquipoDto.nombre && updateEquipoDto.nombre !== equipo.nombre) {
      const existing = await this.equipoRepository.findOne({
        where: { nombre: updateEquipoDto.nombre }
      });
      if (existing) {
        throw new ConflictException('Ya existe un equipo con ese nombre');
      }
    }

    Object.assign(equipo, updateEquipoDto, { actualizadoPor: { id: user.id } as User });
    const saved = await this.equipoRepository.save(equipo);
    return this.findOne(saved.id);
  }

  async changeStatus(id: number, estado: EstadoEquipo, user: any): Promise<Equipo> {
    const equipo = await this.findOne(id);

    equipo.estado = estado;
    equipo.actualizadoPor = { id: user.id } as User;

    const saved = await this.equipoRepository.save(equipo);
    return this.findOne(saved.id);
  }

  async remove(id: number, user: any): Promise<void> {
    const equipo = await this.findOne(id);

    // Regla: comercial solo puede eliminar equipos que creó
    if (user.rol === 'comercial' && equipo.creadoPorId !== user.id) {
      throw new ForbiddenException('No tienes permisos para eliminar este equipo');
    }

    await this.equipoRepository.remove(equipo);
  }

  // --- Mantenimientos y Certificaciones ---

  async createMantenimiento(equipoId: number, dto: CreateMantenimientoDto): Promise<EquipoMantenimiento> {
    const equipo = await this.findOne(equipoId);
    const mantenimiento = this.mantenimientoRepository.create({
      ...dto,
      equipoId: equipo.id
    });
    return this.mantenimientoRepository.save(mantenimiento);
  }

  async getMantenimientos(equipoId: number): Promise<EquipoMantenimiento[]> {
    return this.mantenimientoRepository.find({
      where: { equipoId },
      order: { fechaProgramada: 'ASC', createdAt: 'DESC' }
    });
  }

  async updateMantenimiento(id: number, dto: UpdateMantenimientoDto): Promise<EquipoMantenimiento> {
    const mantenimiento = await this.mantenimientoRepository.findOne({ where: { id } });
    if (!mantenimiento) {
      throw new NotFoundException('Registro de mantenimiento no encontrado');
    }
    Object.assign(mantenimiento, dto);
    return this.mantenimientoRepository.save(mantenimiento);
  }

  async removeMantenimiento(id: number): Promise<void> {
    const mantenimiento = await this.mantenimientoRepository.findOne({ where: { id } });
    if (!mantenimiento) {
      throw new NotFoundException('Registro de mantenimiento no encontrado');
    }
    await this.mantenimientoRepository.remove(mantenimiento);
  }

  // --- Ubicaciones ---

  async getUbicacionActiva(equipoId: number): Promise<EquipoUbicacion | null> {
    await this.findOne(equipoId); // Verificar que existe
    return this.ubicacionRepository.findOne({
      where: { equipoId, fechaFin: IsNull() },
      order: { fechaInicio: 'DESC' }
    });
  }

  async getUbicaciones(equipoId: number): Promise<EquipoUbicacion[]> {
    await this.findOne(equipoId);
    return this.ubicacionRepository.find({
      where: { equipoId },
      order: { fechaInicio: 'DESC' }
    });
  }

  async getAllUbicacionesActivas(): Promise<EquipoUbicacion[]> {
    return this.ubicacionRepository.find({
      where: { fechaFin: IsNull() },
      relations: ['equipo'],
      order: { fechaInicio: 'DESC' }
    });
  }

  async createUbicacion(equipoId: number, dto: CreateUbicacionDto): Promise<EquipoUbicacion> {
    await this.findOne(equipoId);

    // Cerrar ubicación activa si existe
    const ubicacionActiva = await this.getUbicacionActiva(equipoId);
    if (ubicacionActiva) {
      ubicacionActiva.fechaFin = new Date();
      await this.ubicacionRepository.save(ubicacionActiva);
    }

    const ubicacion = this.ubicacionRepository.create({
      ...dto,
      equipoId,
      fechaInicio: new Date(dto.fechaInicio),
    });

    return this.ubicacionRepository.save(ubicacion);
  }

  async cerrarUbicacion(equipoId: number): Promise<void> {
    // Buscar TODAS las ubicaciones activas para corregir posibles inconsistencias
    const ubicacionesActivas = await this.ubicacionRepository.find({
      where: { equipoId, fechaFin: IsNull() }
    });

    if (ubicacionesActivas.length > 0) {
      const fechaFin = new Date();
      // Cerrarlas todas
      for (const ubicacion of ubicacionesActivas) {
        ubicacion.fechaFin = fechaFin;
        await this.ubicacionRepository.save(ubicacion);
      }
    }
  }

  // --- Eventos ---

  async getEventos(equipoId: number, fechaDesde?: Date, fechaHasta?: Date): Promise<EquipoEvento[]> {
    await this.findOne(equipoId);

    const where: any = { equipoId };

    if (fechaDesde && fechaHasta) {
      where.fecha = Between(fechaDesde, fechaHasta);
    } else if (fechaDesde) {
      where.fecha = MoreThanOrEqual(fechaDesde);
    } else if (fechaHasta) {
      where.fecha = LessThanOrEqual(fechaHasta);
    }

    return this.eventoRepository.find({
      where,
      order: { fecha: 'ASC' }
    });
  }

  async getEventosProximos(limite: number = 50): Promise<EquipoEvento[]> {
    const ahora = new Date();
    return this.eventoRepository.find({
      where: { fecha: MoreThanOrEqual(ahora) },
      relations: ['equipo'],
      order: { fecha: 'ASC' },
      take: limite
    });
  }

  async createEvento(equipoId: number, tipoEvento: TipoEvento, fecha: Date, datos?: Record<string, any>): Promise<EquipoEvento> {
    await this.findOne(equipoId);

    const evento = this.eventoRepository.create({
      equipoId,
      tipoEvento,
      fecha,
      datos
    });

    return this.eventoRepository.save(evento);
  }

  // --- Movimientos ---

  async getMovimientos(equipoId: number): Promise<MovimientoEquipo[]> {
    await this.findOne(equipoId);
    return this.movimientoRepository.find({
      where: { equipoId },
      order: { fechaSalida: 'DESC' }
    });
  }

  async getMovimiento(movimientoId: number): Promise<MovimientoEquipo> {
    const movimiento = await this.movimientoRepository.findOne({
      where: { id: movimientoId },
      relations: ['equipo']
    });

    if (!movimiento) {
      throw new NotFoundException('Movimiento no encontrado');
    }

    return movimiento;
  }

  /**
   * Wizard: Crear movimiento con lógica transaccional
   * Crea movimiento, reserva y eventos en una sola transacción
   */
  async createMovimiento(equipoId: number, dto: CreateMovimientoDto): Promise<{
    movimiento: MovimientoEquipo;
    reserva: EquipoReserva;
    eventos: EquipoEvento[];
  }> {
    const equipo = await this.findOne(equipoId);

    // Validar fechas
    const fechaSalida = new Date(dto.fechaSalida);
    const fechaLlegada = new Date(dto.fechaLlegadaEstimada);

    if (fechaLlegada <= fechaSalida) {
      throw new BadRequestException('La fecha de llegada debe ser posterior a la fecha de salida');
    }

    // Verificar disponibilidad (no debe tener reservas activas en ese rango)
    const reservasConflicto = await this.reservaRepository.find({
      where: {
        equipoId,
        estado: EstadoReserva.ACTIVA,
        fechaInicio: LessThanOrEqual(fechaLlegada),
        fechaFin: MoreThanOrEqual(fechaSalida)
      }
    });

    if (reservasConflicto.length > 0) {
      throw new ConflictException('El equipo ya tiene reservas activas en ese rango de fechas');
    }

    // Transacción
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Crear movimiento
      const movimiento = queryRunner.manager.create(MovimientoEquipo, {
        equipoId,
        obraOrigenId: dto.obraOrigenId,
        obraDestinoId: dto.obraDestinoId,
        fechaSalida,
        fechaLlegadaEstimada: fechaLlegada,
        estado: EstadoMovimiento.PENDIENTE
      });
      const movimientoGuardado = await queryRunner.manager.save(movimiento);

      // 2. Crear reserva
      const reserva = queryRunner.manager.create(EquipoReserva, {
        equipoId,
        obraId: dto.obraDestinoId,
        fechaInicio: fechaLlegada,
        fechaFin: new Date(fechaLlegada.getTime() + 30 * 24 * 60 * 60 * 1000), // +30 días por defecto
        estado: EstadoReserva.PROGRAMADA
      });
      const reservaGuardada = await queryRunner.manager.save(reserva);

      // 3. Crear eventos
      const eventos: EquipoEvento[] = [];

      // Evento de traslado
      const eventoTraslado = queryRunner.manager.create(EquipoEvento, {
        equipoId,
        tipoEvento: TipoEvento.TRASLADO,
        fecha: fechaSalida,
        datos: {
          movimientoId: movimientoGuardado.id,
          obraOrigenId: dto.obraOrigenId,
          obraDestinoId: dto.obraDestinoId
        }
      });
      eventos.push(await queryRunner.manager.save(eventoTraslado));

      // Evento de inicio de obra
      const eventoInicio = queryRunner.manager.create(EquipoEvento, {
        equipoId,
        tipoEvento: TipoEvento.INICIO_OBRA,
        fecha: fechaLlegada,
        datos: {
          obraId: dto.obraDestinoId,
          reservaId: reservaGuardada.id
        }
      });
      eventos.push(await queryRunner.manager.save(eventoInicio));

      await queryRunner.commitTransaction();

      return {
        movimiento: movimientoGuardado,
        reserva: reservaGuardada,
        eventos
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Actualizar estado de movimiento
   * Cuando pasa a COMPLETADO, actualiza la ubicación del equipo
   */
  async updateMovimientoEstado(movimientoId: number, dto: UpdateMovimientoEstadoDto): Promise<MovimientoEquipo> {
    const movimiento = await this.getMovimiento(movimientoId);

    // Validar transición de estado
    if (movimiento.estado === EstadoMovimiento.COMPLETADO) {
      throw new BadRequestException('No se puede cambiar el estado de un movimiento completado');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      movimiento.estado = dto.nuevoEstado;
      const movimientoActualizado = await queryRunner.manager.save(movimiento);

      // Si pasa a COMPLETADO, actualizar ubicación
      if (dto.nuevoEstado === EstadoMovimiento.COMPLETADO) {
        // Cerrar ubicación anterior
        const ubicacionActiva = await this.ubicacionRepository.findOne({
          where: { equipoId: movimiento.equipoId, fechaFin: IsNull() }
        });

        if (ubicacionActiva) {
          ubicacionActiva.fechaFin = new Date();
          await queryRunner.manager.save(ubicacionActiva);
        }

        // Crear nueva ubicación en OBRA
        // Nota: Las coordenadas deberían venir de la tabla obras, aquí usamos valores por defecto
        const nuevaUbicacion = queryRunner.manager.create(EquipoUbicacion, {
          equipoId: movimiento.equipoId,
          tipoUbicacion: TipoUbicacion.OBRA,
          obraId: movimiento.obraDestinoId,
          lat: -33.4489, // Santiago por defecto
          lng: -70.6693,
          fechaInicio: new Date()
        });
        await queryRunner.manager.save(nuevaUbicacion);

        // Activar reserva
        const reserva = await queryRunner.manager.findOne(EquipoReserva, {
          where: {
            equipoId: movimiento.equipoId,
            obraId: movimiento.obraDestinoId,
            estado: EstadoReserva.PROGRAMADA
          }
        });

        if (reserva) {
          reserva.estado = EstadoReserva.ACTIVA;
          await queryRunner.manager.save(reserva);
        }
      }

      await queryRunner.commitTransaction();
      return movimientoActualizado;

    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // --- Reservas ---

  async getReservas(equipoId: number): Promise<EquipoReserva[]> {
    await this.findOne(equipoId);
    return this.reservaRepository.find({
      where: { equipoId },
      order: { fechaInicio: 'DESC' }
    });
  }

  async createReserva(equipoId: number, dto: CreateReservaDto): Promise<EquipoReserva> {
    await this.findOne(equipoId);

    const fechaInicio = new Date(dto.fechaInicio);
    const fechaFin = new Date(dto.fechaFin);

    if (fechaFin <= fechaInicio) {
      throw new BadRequestException('La fecha de fin debe ser posterior a la fecha de inicio');
    }

    // Verificar conflictos
    const reservasConflicto = await this.reservaRepository.find({
      where: {
        equipoId,
        estado: EstadoReserva.ACTIVA,
        fechaInicio: LessThanOrEqual(fechaFin),
        fechaFin: MoreThanOrEqual(fechaInicio)
      }
    });

    if (reservasConflicto.length > 0) {
      throw new ConflictException('Ya existe una reserva activa en ese rango de fechas');
    }

    const reserva = this.reservaRepository.create({
      equipoId,
      obraId: dto.obraId,
      fechaInicio,
      fechaFin,
      estado: fechaInicio > new Date() ? EstadoReserva.PROGRAMADA : EstadoReserva.ACTIVA
    });

    // Crear evento de reserva
    await this.createEvento(equipoId, TipoEvento.RESERVA, fechaInicio, {
      obraId: dto.obraId,
      reservaId: reserva.id
    });

    return this.reservaRepository.save(reserva);
  }

  // --- Estados Comerciales y Reservas (Cotizaciones) ---

  async actualizarEstadoComercial(
    equipoId: number,
    estado: EstadoComercialEquipo,
    cotizacionId?: number
  ): Promise<Equipo> {
    const equipo = await this.findOne(equipoId);

    equipo.estadoComercial = estado;

    // Si se libera, limpiamos la referencia
    if (estado === EstadoComercialEquipo.DISPONIBLE) {
      equipo.cotizacionActualId = null;
    } else if (cotizacionId) {
      // Si se bloquea, asignamos la cotización
      equipo.cotizacionActualId = cotizacionId;
    }

    return this.equipoRepository.save(equipo);
  }

  async checkEstadoComercial(equipoId: number): Promise<boolean> {
    const equipo = await this.findOne(equipoId);
    return equipo.estadoComercial === EstadoComercialEquipo.DISPONIBLE;
  }
}

