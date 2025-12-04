import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo, EstadoEquipo } from './entities/equipo.entity';
import { CreateEquipoDto } from './dtos/create-equipo.dto';
import { UpdateEquipoDto } from './dtos/update-equipo.dto';
import { User } from '../users/user.entity';

@Injectable()
export class EquiposService {
  constructor(
    @InjectRepository(Equipo)
    private readonly equipoRepository: Repository<Equipo>,
  ) {}

  async create(createEquipoDto: CreateEquipoDto, user: User): Promise<Equipo> {
    // Verificar duplicados por nombre
    const existing = await this.equipoRepository.findOne({ 
      where: { nombre: createEquipoDto.nombre } 
    });
    if (existing) {
      throw new ConflictException('Ya existe un equipo con ese nombre');
    }

    const equipo = this.equipoRepository.create({
      ...createEquipoDto,
      creadoPor: user,
      actualizadoPor: user,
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
        '(equipo.nombre ILIKE :search OR equipo.descripcion ILIKE :search)',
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

  async update(id: number, updateEquipoDto: UpdateEquipoDto, user: User): Promise<Equipo> {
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

    Object.assign(equipo, updateEquipoDto, { actualizadoPor: user });
    const saved = await this.equipoRepository.save(equipo);
    return this.findOne(saved.id);
  }

  async changeStatus(id: number, estado: EstadoEquipo, user: User): Promise<Equipo> {
    const equipo = await this.findOne(id);
    
    equipo.estado = estado;
    equipo.actualizadoPor = user;
    
    const saved = await this.equipoRepository.save(equipo);
    return this.findOne(saved.id);
  }

  async remove(id: number, user: User): Promise<void> {
    const equipo = await this.findOne(id);

    // Regla: comercial solo puede eliminar equipos que creó
    if (user.rol === 'comercial' && equipo.creadoPorId !== user.id) {
      throw new ForbiddenException('No tienes permisos para eliminar este equipo');
    }

    await this.equipoRepository.remove(equipo);
  }
}
