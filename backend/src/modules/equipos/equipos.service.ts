import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo, EstadoEquipo } from './entities/equipo.entity';
import { EquipoConfiguracion } from './entities/equipo-configuracion.entity';
import { CreateEquipoDto } from './dtos/create-equipo.dto';
import { UpdateEquipoDto } from './dtos/update-equipo.dto';
import { CreateConfiguracionEquipoDto } from './dtos/create-configuracion-equipo.dto';
import { UpdateConfiguracionEquipoDto } from './dtos/update-configuracion-equipo.dto';
import { EquipoMantenimiento } from './entities/equipo-mantenimiento.entity';
import { CreateMantenimientoDto } from './dtos/create-mantenimiento.dto';
import { UpdateMantenimientoDto } from './dtos/update-mantenimiento.dto';
import { User } from '../users/user.entity';

@Injectable()
export class EquiposService {
  constructor(
    @InjectRepository(Equipo)
    private readonly equipoRepository: Repository<Equipo>,
    @InjectRepository(EquipoConfiguracion)
    private readonly configuracionRepository: Repository<EquipoConfiguracion>,
    @InjectRepository(EquipoMantenimiento)
    private readonly mantenimientoRepository: Repository<EquipoMantenimiento>,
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
}
