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
  ) { }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password, nombre_usuario, rut } = createUserDto;

    // Validación básica de RUT chileno
    if (!this.isValidChileanRut(rut)) {
      throw new ConflictException('RUT inválido'); // Using ConflictException for simplicity or BadRequestException
    }

    const existingUser = await this.usersRepository.findOne({
      where: [
        { email },
        { nombre_usuario: nombre_usuario || '' },
        { rut }
      ]
    });

    if (existingUser) {
      throw new ConflictException('El email, RUT o nombre de usuario ya existe');
    }

    const salt = bcrypt.genSaltSync();
    const hashedPassword = bcrypt.hashSync(password, salt);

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

  // Validación básica de RUT chileno (sin puntos, con guion)
  private isValidChileanRut(rut: string): boolean {
    if (!rut) return false;

    const clean = rut.replace(/\./g, '').toLowerCase();
    const rutRegex = /^\d{7,8}-[\dk]$/;
    if (!rutRegex.test(clean)) return false;

    const [body, dv] = clean.split('-');
    let sum = 0;
    let multiplier = 2;

    for (let i = body.length - 1; i >= 0; i--) {
      sum += parseInt(body[i], 10) * multiplier;
      multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }

    const expected = 11 - (sum % 11);
    const dvExpected = expected === 11 ? '0' : expected === 10 ? 'k' : expected.toString();

    return dv === dvExpected;
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.find({
      select: [
        'id',
        'nombre',
        'apellido',
        'rut',
        'telefono',
        'email',
        'nombre_usuario',
        'rol',
        'estado',
        'creadoEn',
      ],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      return await this.usersRepository.findOne({ where: { email } });
    } catch (error) {
      throw new InternalServerErrorException('Error al buscar usuario por email');
    }
  }

  async findById(id: number): Promise<User | null> {
    try {
      return await this.usersRepository.findOne({ where: { id } });
    } catch (error) {
      throw new InternalServerErrorException('Error al buscar usuario por ID');
    }
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    if (updateUserDto.password) {
      const salt = bcrypt.genSaltSync();
      updateUserDto.password = bcrypt.hashSync(updateUserDto.password, salt);
    }

    Object.assign(user, updateUserDto);

    try {
      return await this.usersRepository.save(user);
    } catch (error) {
      throw new InternalServerErrorException('Error al actualizar el usuario');
    }
  }

  async remove(id: number): Promise<void> {
    // Soft delete: marcar como inactivo en lugar de eliminar físicamente
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    user.estado = 'inactivo';

    try {
      await this.usersRepository.save(user);
    } catch (error) {
      throw new InternalServerErrorException('Error al desactivar el usuario');
    }
  }

  async changeStatus(id: number, estado: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    user.estado = estado;

    try {
      return await this.usersRepository.save(user);
    } catch (error) {
      throw new InternalServerErrorException('Error al cambiar el estado del usuario');
    }
  }

  async resetPassword(id: number, newPassword?: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const rawPassword = newPassword && newPassword.trim().length >= 6
      ? newPassword
      : Math.random().toString(36).slice(-10);

    const salt = bcrypt.genSaltSync();
    const hashedPassword = bcrypt.hashSync(rawPassword, salt);

    user.password = hashedPassword;

    try {
      const saved = await this.usersRepository.save(user);
      // La contraseña en texto plano debería ser gestionada por quien llama (correo, etc.)
      return saved;
    } catch (error) {
      throw new InternalServerErrorException('Error al restablecer la contraseña');
    }
  }
}
