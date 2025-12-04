import {
    Controller,
    Get,
    Post,
    Body,
    Put,
    Param,
    Delete,
    UseGuards,
    ParseIntPipe,
    Patch,
    BadRequestException
} from '@nestjs/common';

import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
    constructor(private readonly usersService: UsersService) { }

    // SOLO ADMIN puede crear usuarios
    @Post()
    @UseGuards(RolesGuard)
    @Roles('administrador')
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto);
    }

    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get('profile')
    getProfile(@GetUser('userId') userId: number) {
        return this.usersService.findById(userId);
    }

    @Get('current')
    getCurrentUser(@GetUser() user: any) {
        return {
            message: 'Usuario autenticado',
            user,
        };
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findById(id);
    }

    @Put(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto
    ) {
        return this.usersService.update(id, updateUserDto);
    }

    // Desactivación lógica
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.changeStatus(id, 'inactivo');
    }

    @Patch(':id/status')
    changeStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body('estado') estado: 'activo' | 'inactivo',
    ) {
        if (!['activo', 'inactivo'].includes(estado)) {
            throw new BadRequestException('Estado inválido');
        }
        return this.usersService.changeStatus(id, estado);
    }

    @Patch(':id/reset-password')
    resetPassword(
        @Param('id', ParseIntPipe) id: number,
        @Body('password') password: string,
    ) {
        if (!password) {
            throw new BadRequestException('La contraseña es obligatoria');
        }

        return this.usersService.resetPassword(id, password);
    }
}
