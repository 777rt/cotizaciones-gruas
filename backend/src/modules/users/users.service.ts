import { Injectable, InternalServerErrorException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>
  ) {}

  // ------------------------------
  // Crear usuario
  // ------------------------------
  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password, nombre_usuario } = createUserDto;

    const existingUser = await this.usersRepository.findOne({
      where: [{ email }, { nombre_usuario: nombre_usuario || '' }]
    });

    if (existingUser) {
      throw new ConflictException('El email o nombre de usuario ya existe');
    }

    const hashedPassword = bcrypt.hashSync(password, bcrypt.genSaltSync());

    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
      nombre_usuario: nombre_usuario || email.split('@')[0]
    });

    try {
      return await this.usersRepository.save(user);
    } catch (error) {
      throw new InternalServerErrorException('Error al crear el usuario');
    }
  }

  // ------------------------------
  // Obtener todos los usuarios
  // ------------------------------
  async findAll(): Promise<User[]> {
    return await this.usersRepository.find({
      select: [
        'id',
        'nombre',
        'apellido',
        'email',
        'rut',
        'nombre_usuario',
        'telefono',
        'rol',
        'estado',
        'creadoEn'
      ]
    });
  }

  // ------------------------------
  // Buscar por email
  // ------------------------------
  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({ where: { email } });
  }

  // ------------------------------
  // Buscar por ID
  // ------------------------------
  async findById(id: number): Promise<User | null> {
    return await this.usersRepository.findOne({ where: { id } });
  }

  // ------------------------------
  // Actualizar usuario
  // ------------------------------
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    // ❗ NO permitir actualizar el RUT
    if ('rut' in updateUserDto) {
      delete updateUserDto.rut;
    }

    // Si viene password → encriptar
    if (updateUserDto.password) {
      updateUserDto.password = bcrypt.hashSync(updateUserDto.password, bcrypt.genSaltSync());
    }

    Object.assign(user, updateUserDto);

    try {
      return await this.usersRepository.save(user);
    } catch (error) {
      throw new InternalServerErrorException('Error al actualizar el usuario');
    }
  }

  // ------------------------------
  // Eliminar físicamente (no se usa)
  // Mejor usar desactivación lógica
  // ------------------------------
  async remove(id: number): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
  }

  // ------------------------------
  // Cambiar estado (activo / inactivo)
  // ------------------------------
  async changeStatus(id: number, estado: 'activo' | 'inactivo'): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    user.estado = estado;

    return await this.usersRepository.save(user);
  }

  // ------------------------------
  // Resetear contraseña
  // ------------------------------
  async resetPassword(id: number, newPassword?: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const passwordToSet =
      newPassword || Math.random().toString(36).slice(-10);

    user.password = bcrypt.hashSync(passwordToSet, bcrypt.genSaltSync());

    return await this.usersRepository.save(user);
  }
}
