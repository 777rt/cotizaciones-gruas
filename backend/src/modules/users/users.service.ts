import { Injectable, InternalServerErrorException, NotFoundException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, Between, LessThan } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import * as bcrypt from 'bcryptjs';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { TipoAccion, ModuloSistema } from '../activity-logs/activity-log.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @Inject(forwardRef(() => ActivityLogsService))
    private readonly activityLogsService: ActivityLogsService
  ) { }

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
        'creadoEn',
        'ultimoLogin'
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
  async update(id: number, updateUserDto: UpdateUserDto, actorId?: number, ipAddress?: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    // Guardar datos anteriores para auditoría
    const datosAnteriores = { ...user };
    delete datosAnteriores.password; // No guardar password en logs

    // ❗ NO permitir actualizar el RUT
    if ('rut' in updateUserDto) {
      delete updateUserDto.rut;
    }

    // Detectar cambio de rol
    const cambioRol = updateUserDto.rol && updateUserDto.rol !== user.rol;
    const rolAnterior = user.rol;

    // Si viene password → encriptar
    if (updateUserDto.password) {
      updateUserDto.password = bcrypt.hashSync(updateUserDto.password, bcrypt.genSaltSync());
    }

    Object.assign(user, updateUserDto);

    try {
      const updatedUser = await this.usersRepository.save(user);

      // Preparar datos nuevos para auditoría
      const datosNuevos = { ...updatedUser };
      delete datosNuevos.password;

      // Registrar cambio de perfil
      if (actorId) {
        await this.activityLogsService.logProfileChange(
          actorId,
          id,
          datosAnteriores,
          datosNuevos,
          ipAddress
        );

        // Si hubo cambio de rol, registrar específicamente
        if (cambioRol) {
          await this.activityLogsService.logRoleChange(
            actorId,
            id,
            rolAnterior,
            user.rol,
            ipAddress
          );
        }
      }

      return updatedUser;
    } catch (error) {
      throw new InternalServerErrorException('Error al actualizar el usuario');
    }
  }

  // ------------------------------
  // Eliminar permanentemente de la base de datos
  // ------------------------------
  async permanentDelete(id: number): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
  }

  // ------------------------------
  // Cambiar estado (activo / inactivo)
  // ------------------------------
  async changeStatus(id: number, estado: 'activo' | 'inactivo', actorId?: number, ipAddress?: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const estadoAnterior = user.estado;
    user.estado = estado;

    const updatedUser = await this.usersRepository.save(user);

    // Registrar cambio de estado
    if (actorId) {
      await this.activityLogsService.logStatusChange(
        actorId,
        id,
        estadoAnterior,
        estado,
        ipAddress
      );
    }

    return updatedUser;
  }

  // ------------------------------
  // Resetear contraseña
  // ------------------------------
  async resetPassword(id: number, newPassword?: string, actorId?: number, ipAddress?: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const passwordToSet =
      newPassword || Math.random().toString(36).slice(-10);

    user.password = bcrypt.hashSync(passwordToSet, bcrypt.genSaltSync());

    const updatedUser = await this.usersRepository.save(user);

    // Registrar reset de contraseña
    if (actorId) {
      await this.activityLogsService.logPasswordReset(
        actorId,
        id,
        ipAddress
      );
    }

    return updatedUser;
  }

  // ------------------------------
  // Actualizar Último Login
  // ------------------------------
  async updateLastLogin(id: number): Promise<void> {
    await this.usersRepository.update(id, { ultimoLogin: new Date() });
  }

  // ------------------------------
  // Dashboard Stats
  // ------------------------------
  async getDashboardStats() {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const twoMonthsAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeDaily,
      activeWeekly,
      activeMonthly,
      newUsersLastMonth,
      newUsersPreviousMonth,
      recurringUsers
    ] = await Promise.all([
      this.usersRepository.count(),
      this.usersRepository.count({ where: { ultimoLogin: MoreThan(oneDayAgo) } }),
      this.usersRepository.count({ where: { ultimoLogin: MoreThan(oneWeekAgo) } }),
      this.usersRepository.count({ where: { ultimoLogin: MoreThan(oneMonthAgo) } }),
      this.usersRepository.count({ where: { creadoEn: MoreThan(oneMonthAgo) } }),
      this.usersRepository.count({ where: { creadoEn: Between(twoMonthsAgo, oneMonthAgo) } }),
      this.usersRepository.count({ where: { ultimoLogin: MoreThan(oneMonthAgo), creadoEn: LessThan(oneMonthAgo) } })
    ]);

    const growthRate = newUsersPreviousMonth === 0
      ? (newUsersLastMonth > 0 ? 100 : 0)
      : ((newUsersLastMonth - newUsersPreviousMonth) / newUsersPreviousMonth) * 100;

    // Trend Data (Last 6 months)
    const trendData = await this.usersRepository.query(`
      SELECT DATE_FORMAT(creado_en, '%Y-%m') as month, COUNT(*) as count
      FROM usuarios
      WHERE creado_en >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY month
      ORDER BY month ASC
    `);

    return {
      totalUsers,
      activeUsers: {
        daily: activeDaily,
        weekly: activeWeekly,
        monthly: activeMonthly
      },
      growthRate,
      newVsRecurring: {
        new: newUsersLastMonth,
        recurring: recurringUsers
      },
      trendData
    };
  }
}
