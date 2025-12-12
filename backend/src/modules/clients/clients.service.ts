import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dtos/create-client.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateClientDto } from './dtos/update-client.dto';
import { User } from '../users/user.entity';
import { isValidRut } from '../../utils/rut.utils';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) { }

  async create(createClientDto: CreateClientDto, user: any): Promise<Client> {
    // 1) Validar RUT
    if (!isValidRut(createClientDto.rut)) {
      throw new BadRequestException('El RUT ingresado no es válido');
    }

    // 2) Normalizar RUT (sin puntos, con guion)
    const cleanRut = createClientDto.rut.replace(/\./g, '').toLowerCase();

    // 3) Verificar duplicados
    const existing = await this.clientRepository.findOne({ where: { rut: cleanRut } });
    if (existing) {
      throw new ConflictException('Ya existe un cliente registrado con este RUT');
    }

    // 4) Crear cliente, asignando las relaciones por ID
    // El objeto user del JWT solo contiene { userId, id, email, rol, nombre_usuario }
    const client = this.clientRepository.create({
      ...createClientDto,
      rut: cleanRut,
      creadoPor: { id: user.id } as User,
      actualizadoPor: { id: user.id } as User,
    });

    const saved = await this.clientRepository.save(client);

    // 5) Devolver con relaciones cargadas (útil para mostrar en front)
    return this.findOne(saved.id);
  }

  async findAll(page: number = 1, limit: number = 10, search?: string): Promise<{ data: Client[]; total: number }> {
    const p = Number(page) || 1;
    const l = Number(limit) || 10;
    const skip = (p - 1) * l;

    const queryBuilder = this.clientRepository
      .createQueryBuilder('client')
      .leftJoinAndSelect('client.creadoPor', 'creador')
      .leftJoinAndSelect('client.actualizadoPor', 'editor')
      .select([
        'client',
        'creador.id',
        'creador.nombre',
        'creador.apellido',
        'editor.id',
        'editor.nombre',
        'editor.apellido',
      ])
      .skip(skip)
      .take(l)
      .orderBy('client.createdAt', 'DESC');

    if (search) {
      queryBuilder.where(
        '(client.nombreFantasia LIKE :search OR client.razonSocial LIKE :search OR client.rut LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findOne(id: number): Promise<Client> {
    const client = await this.clientRepository.findOne({
      where: { id },
      relations: ['creadoPor', 'actualizadoPor'],
    });

    if (!client) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }

    return client;
  }

  async findByRut(rut: string): Promise<Client | null> {
    const cleanRut = rut.replace(/\./g, '').toLowerCase();
    return await this.clientRepository.findOne({
      where: { rut: cleanRut },
      relations: ['creadoPor', 'actualizadoPor'],
    });
  }

  async update(id: number, updateClientDto: UpdateClientDto, user: any): Promise<Client> {
    const client = await this.findOne(id);

    // Regla: comercial solo puede editar los que creó
    if (user.rol === 'comercial' && client.creadoPorId !== user.id) {
      throw new ForbiddenException('No tienes permisos para editar este cliente (solo puedes editar los que creaste)');
    }

    if ((updateClientDto as any).rut) {
      if (!isValidRut((updateClientDto as any).rut)) {
        throw new BadRequestException('El RUT ingresado no es válido');
      }
      const cleanRut = (updateClientDto as any).rut.replace(/\./g, '').toLowerCase();

      const existing = await this.clientRepository.findOne({ where: { rut: cleanRut } });
      if (existing && existing.id !== id) {
        throw new ConflictException('Ya existe otro cliente con este RUT');
      }
      (updateClientDto as any).rut = cleanRut;
    }

    Object.assign(client, updateClientDto);
    client.actualizadoPor = { id: user.id } as User;

    await this.clientRepository.save(client);
    return this.findOne(id);
  }

  async changeStatus(id: number, estado: string, user: any): Promise<Client> {
    const client = await this.findOne(id);

    if (user.rol === 'comercial' && client.creadoPorId !== user.id) {
      throw new ForbiddenException('No tienes permisos para cambiar el estado de este cliente');
    }

    client.estado = estado;
    client.actualizadoPor = { id: user.id } as User;

    await this.clientRepository.save(client);
    return this.findOne(id);
  }

  async remove(id: number, user: any): Promise<void> {
    const client = await this.findOne(id);

    if (user.rol === 'comercial' && client.creadoPorId !== user.id) {
      throw new ForbiddenException('No tienes permisos para eliminar este cliente');
    }

    await this.clientRepository.delete(id);
  }
}