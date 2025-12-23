import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ComisionesService } from './comisiones.service';
import { GetUser } from '../../auth/decorators/get-user.decorator';
import { User } from '../../users/user.entity';

@Controller('comisiones')
export class ComisionesController {
    constructor(private readonly comisionesService: ComisionesService) { }

    @Get('summary')
    getSummary(@GetUser() user: User) {
        // In a real app, strict AuthGuard should be here
        // For dev/demo, we might need to handle user undefined if no guard used yet
        // Assuming user ID 1 for now if undefined for testing
        const userId = user ? user.id : 1;
        return this.comisionesService.getSummary(userId);
    }

    @Get()
    findAll(@GetUser() user: User) {
        const userId = user ? user.id : 1;
        return this.comisionesService.findAll(userId);
    }

    @Post('calculate')
    calculate(@Body() body: { monto: number, tipo: any }) {
        return {
            comision_estimada: this.comisionesService.calculateProjection(body.monto, body.tipo)
        };
    }
}
