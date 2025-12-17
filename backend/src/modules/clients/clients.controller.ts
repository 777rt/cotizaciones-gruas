import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, Query, ParseIntPipe, Req, Patch } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dtos/create-client.dto';
import { UpdateClientDto } from './dtos/update-client.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/user.entity';

@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientsController {
    constructor(private readonly clientsService: ClientsService) { }

    @Post()
    create(@Body() createClientDto: CreateClientDto, @GetUser() user: User) {
        console.log('Recibiendo payload cliente:', JSON.stringify(createClientDto));
        return this.clientsService.create(createClientDto, user);
    }

    @Get()
    findAll(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
        @Query('search') search?: string
    ) {
        return this.clientsService.findAll(page, limit, search);
    }

    @Get('check-rut/:rut')
    async checkRut(@Param('rut') rut: string) {
        const client = await this.clientsService.findByRut(rut);
        return { exists: !!client };
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.clientsService.findOne(id);
    }

    @Put(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateClientDto: UpdateClientDto,
        @GetUser() user: User
    ) {
        return this.clientsService.update(id, updateClientDto, user);
    }

    @Patch(':id/status')
    changeStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body('estado') estado: string,
        @GetUser() user: User
    ) {
        return this.clientsService.changeStatus(id, estado, user);
    }

    @Delete(':id')
    remove(
        @Param('id', ParseIntPipe) id: number,
        @GetUser() user: User
    ) {
        return this.clientsService.remove(id, user);
    }
}
