import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';

/**
 * DTO para actualización de usuarios
 * 
 * Hereda todas las propiedades de CreateUserDto pero las hace opcionales
 * Permite actualizaciones parciales de usuarios
 */
export class UpdateUserDto extends PartialType(CreateUserDto) { }
