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
    ForbiddenException,
} from '@nestjs/common';
import { Auth } from '../../../auth/application/decorators/auth.decorator';
import { CurrentUser } from '../../../../shared/common/decorators/current-user.decorator';
import { UserRole } from '../dto/create-user.dto';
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
import { DashboardStatsDto } from '../dto/dashboard-stats.dto';
import { ErrorResponseDto } from '../../../../shared/common/dto/error-response.dto';
import { Public } from '../../../../shared/common/decorators/public.decorator';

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
    @Auth(UserRole.ADMIN) // Solo Admin puede crear usuarios backend
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Crear nuevo usuario' })
    @ApiResponse({ status: 201, type: UserResponseDto })
    async create(@Body() createUserDto: CreateUserDto, @CurrentUser() user: any): Promise<UserResponseDto> {
        return this.usersService.create(createUserDto, user);
    }

    @Get()
    @Auth(UserRole.ADMIN) // Solo Admin ve todos
    @ApiOperation({ summary: 'Obtener todos los usuarios' })
    @ApiResponse({ status: 200, type: [UserResponseDto] })
    async findAll(@Query('page') page?: number, @Query('limit') limit?: number): Promise<UserResponseDto[]> {
        return this.usersService.findAll();
    }

    @Get('stats/dashboard')
    @Auth(UserRole.ADMIN)
    @ApiOperation({ summary: 'Obtener estadísticas para el dashboard' })
    @ApiResponse({ status: 200, type: DashboardStatsDto })
    async getDashboardStats() {
        return this.usersService.getDashboardStats();
    }

    @Get(':id')
    @Auth(UserRole.ADMIN)
    @ApiOperation({ summary: 'Obtener un usuario por ID' })
    @ApiResponse({ status: 200, type: UserResponseDto })
    async findOne(@Param('id') id: string): Promise<UserResponseDto> {
        return this.usersService.findOne(+id);
    }

    @Put(':id')
    @Auth(UserRole.ADMIN, UserRole.COMERCIAL, UserRole.OPERADOR, UserRole.CLIENTE)
    @ApiOperation({ summary: 'Actualizar usuario' })
    @ApiResponse({ status: 200, type: UserResponseDto })
    async update(
        @Param('id') id: string,
        @Body() updateUserDto: UpdateUserDto,
        @CurrentUser() user: any,
    ): Promise<UserResponseDto> {
        await this.usersService.ensureOwnership(+id, user); // Validación de propiedad
        return this.usersService.update(+id, updateUserDto, user);
    }

    @Delete(':id')
    @Auth(UserRole.ADMIN) // Solo Admin elimina
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Eliminar usuario' })
    async remove(@Param('id') id: string, @CurrentUser() user: any): Promise<void> {
        return this.usersService.remove(+id, user);
    }

    @Post(':id/change-password')
    @Auth(UserRole.ADMIN, UserRole.COMERCIAL, UserRole.OPERADOR, UserRole.CLIENTE)
    @HttpCode(HttpStatus.OK)
    async changePassword(
        @Param('id') id: string,
        @Body() changePasswordDto: ChangePasswordDto,
        @CurrentUser() currentUser: any,
    ): Promise<{ message: string }> {
        await this.usersService.ensureOwnership(+id, currentUser);
        await this.usersService.changePassword(+id, changePasswordDto);
        return { message: 'Contraseña actualizada exitosamente' };
    }
}
