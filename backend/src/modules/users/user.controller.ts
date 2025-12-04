import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, ParseIntPipe, Patch } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    create(@Body() createUserDto: CreateUserDto) {
        console.log('Creating user:', createUserDto);
        return this.usersService.create(createUserDto);
    }

    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get('profile')
    async getProfile(@GetUser('userId') userId: number) {
        return this.usersService.findById(userId);
    }

    @Get('me')
    async getCurrentUser(@GetUser() user: any) {
        return {
            message: 'Usuario autenticado',
            user
        };
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findById(id);
    }

    @Put(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(id, updateUserDto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        // Desactivación lógica: marcar como inactivo en lugar de eliminar
        return this.usersService.changeStatus(id, 'inactivo');
    }

    @Patch(':id/status')
    changeStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body('estado') estado: 'activo' | 'inactivo',
    ) {
        return this.usersService.changeStatus(id, estado);
    }

    @Patch(':id/reset-password')
    resetPassword(
        @Param('id', ParseIntPipe) id: number,
        @Body('password') password?: string,
    ) {
        return this.usersService.resetPassword(id, password);
    }
}
