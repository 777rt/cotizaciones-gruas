import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dtos/create-client.dto';
import { UpdateClientDto } from './dtos/update-client.dto';
import { User } from '../users/user.entity';
import { isValidRut } from '../../utils/rut.utils';

@Injectable()
export class ClientsService {
    constructor(
        @InjectRepository(Client)
        private readonly clientRepository: Repository<Client>,
    ) { }

    async create(createClientDto: CreateClientDto, user: User): Promise<Client> {
        // 1. Validar RUT
        if (!isValidRut(createClientDto.rut)) {
            throw new BadRequestException('El RUT ingresado no es válido');
        }

        // 2. Normalizar RUT (sin puntos, con guion)
        const cleanRut = createClientDto.rut.replace(/\./g, '').toLowerCase();

        // 3. Verificar duplicados
        const existing = await this.clientRepository.findOne({ where: { rut: cleanRut } });
        if (existing) {
            throw new ConflictException('Ya existe un cliente registrado con este RUT');
        }

        // 4. Crear cliente
        const client = this.clientRepository.create({
            ...createClientDto,
            rut: cleanRut,
            creadoPor: user,
            actualizadoPor: user,
        });

        return await this.clientRepository.save(client);
    }

    async findAll(page: number = 1, limit: number = 10, search?: string): Promise<{ data: Client[], total: number }> {
        const skip = (page - 1) * limit;

        const queryBuilder = this.clientRepository.createQueryBuilder('client')
            .leftJoinAndSelect('client.creadoPor', 'creador')
            .leftJoinAndSelect('client.actualizadoPor', 'editor')
            .select([
                'client',
                'creador.nombre', 'creador.apellido',
                'editor.nombre', 'editor.apellido'
            ])
            .skip(skip)
            .take(limit)
            .orderBy('client.createdAt', 'DESC');

        if (search) {
            queryBuilder.where(
                '(client.nombreFantasia LIKE :search OR client.razonSocial LIKE :search OR client.rut LIKE :search)',
                { search: `%${search}%` }
            );
        }

        const [data, total] = await queryBuilder.getManyAndCount();

        return { data, total };
    }

    async findOne(id: number): Promise<Client> {
        const client = await this.clientRepository.findOne({
            where: { id },
            relations: ['creadoPor', 'actualizadoPor']
        });

        if (!client) {
            throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
        }

        return client;
    }

    async findByRut(rut: string): Promise<Client | null> {
        const cleanRut = rut.replace(/\./g, '').toLowerCase();
        return await this.clientRepository.findOne({ where: { rut: cleanRut } });
    }

    async update(id: number, updateClientDto: UpdateClientDto, user: User): Promise<Client> {
        const client = await this.findOne(id);

        // Regla de Negocio: Comercial solo puede editar clientes que él creó
        if (user.rol === 'comercial' && client.creadoPor?.id !== user.id) {
            throw new ForbiddenException('No tienes permisos para editar este cliente (solo puedes editar los que creaste)');
        }

        // Validar RUT si se está actualizando
        if (updateClientDto.rut) {
            if (!isValidRut(updateClientDto.rut)) {
                throw new BadRequestException('El RUT ingresado no es válido');
            }
            const cleanRut = updateClientDto.rut.replace(/\./g, '').toLowerCase();

            // Verificar si el nuevo RUT ya existe en otro cliente
            const existing = await this.clientRepository.findOne({ where: { rut: cleanRut } });
            if (existing && existing.id !== id) {
                throw new ConflictException('Ya existe otro cliente con este RUT');
            }
            updateClientDto.rut = cleanRut;
        }

        Object.assign(client, updateClientDto);
        client.actualizadoPor = user;

        return await this.clientRepository.save(client);
    }

    async changeStatus(id: number, estado: string, user: User): Promise<Client> {
        const client = await this.findOne(id);

        // Solo admin puede bloquear/desbloquear libremente? O todos?
        // Asumiremos que sigue las mismas reglas de edición
        if (user.rol === 'comercial' && client.creadoPor?.id !== user.id) {
            throw new ForbiddenException('No tienes permisos para cambiar el estado de este cliente');
        }

        client.estado = estado;
        client.actualizadoPor = user;

        return await this.clientRepository.save(client);
    }
}
