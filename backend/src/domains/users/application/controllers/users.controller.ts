import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    HttpCode,
    HttpStatus,
    Query,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiParam,
    ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from '../../domain/services/users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserResponseDto } from '../dto/user-response.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';

/**
 * Controlador de Usuarios
 * 
 * Responsabilidades:
 * - Recibir y validar requests HTTP
 * - Delegar lógica de negocio al servicio
 * - Retornar respuestas estandarizadas
 * - Documentar API con Swagger
 */
@ApiTags('users')
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Crear nuevo usuario',
        description: 'Crea un nuevo usuario en el sistema con validación de email único y contraseña segura',
    })
    @ApiResponse({
        status: 201,
        description: 'Usuario creado exitosamente',
        type: UserResponseDto,
    })
    @ApiResponse({
        status: 400,
        description: 'Datos inválidos o email ya registrado',
    })
    async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
        return this.usersService.create(createUserDto);
    }

    @Get()
    @ApiOperation({
        summary: 'Obtener todos los usuarios',
        description: 'Retorna lista completa de usuarios con paginación opcional',
    })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiResponse({
        status: 200,
        description: 'Lista de usuarios',
        type: [UserResponseDto],
    })
    async findAll(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ): Promise<UserResponseDto[]> {
        return this.usersService.findAll();
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Obtener usuario por ID',
        description: 'Retorna los detalles de un usuario específico',
    })
    @ApiParam({ name: 'id', description: 'ID del usuario', type: Number })
    @ApiResponse({
        status: 200,
        description: 'Usuario encontrado',
        type: UserResponseDto,
    })
    @ApiResponse({
        status: 404,
        description: 'Usuario no encontrado',
    })
    async findOne(@Param('id') id: string): Promise<UserResponseDto> {
        return this.usersService.findOne(+id);
    }

    @Put(':id')
    @ApiOperation({
        summary: 'Actualizar usuario',
        description: 'Actualiza los datos de un usuario existente',
    })
    @ApiParam({ name: 'id', description: 'ID del usuario', type: Number })
    @ApiResponse({
        status: 200,
        description: 'Usuario actualizado',
        type: UserResponseDto,
    })
    @ApiResponse({
        status: 404,
        description: 'Usuario no encontrado',
    })
    async update(
        @Param('id') id: string,
        @Body() updateUserDto: UpdateUserDto,
    ): Promise<UserResponseDto> {
        return this.usersService.update(+id, updateUserDto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: 'Eliminar usuario',
        description: 'Elimina un usuario del sistema (soft delete)',
    })
    @ApiParam({ name: 'id', description: 'ID del usuario', type: Number })
    @ApiResponse({
        status: 204,
        description: 'Usuario eliminado',
    })
    @ApiResponse({
        status: 404,
        description: 'Usuario no encontrado',
    })
    async remove(@Param('id') id: string): Promise<void> {
        return this.usersService.remove(+id);
    }

    @Post(':id/change-password')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Cambiar contraseña',
        description: 'Permite al usuario cambiar su contraseña actual',
    })
    @ApiParam({ name: 'id', description: 'ID del usuario', type: Number })
    @ApiResponse({
        status: 200,
        description: 'Contraseña actualizada exitosamente',
    })
    @ApiResponse({
        status: 400,
        description: 'Contraseña actual incorrecta o nueva contraseña inválida',
    })
    async changePassword(
        @Param('id') id: string,
        @Body() changePasswordDto: ChangePasswordDto,
    ): Promise<{ message: string }> {
        await this.usersService.changePassword(+id, changePasswordDto);
        return { message: 'Contraseña actualizada exitosamente' };
    }
}
