import { Controller, Get, Post, Body, Param, Put, UseGuards, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { UpdateConfigDto } from './dto/update-config.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    @Get('alerts')
    async getAlerts() {
        return this.notificationsService.getUnreadAlerts();
    }

    @Post('alerts')
    async createAlert(@Body() dto: CreateAlertDto) {
        return this.notificationsService.createAlert(dto);
    }

    @Put('alerts/:id/read')
    async markAsRead(@Param('id') id: number) {
        return this.notificationsService.markAsRead(id);
    }

    @Get('config')
    async getConfig(@Request() req) {
        const userId = req.user.id || req.user.userId;
        return this.notificationsService.getConfig(userId);
    }

    @Put('config')
    async updateConfig(@Request() req, @Body() dto: UpdateConfigDto) {
        // Force integer conversion just in case
        const userId = Number(req.user.id || req.user.userId);
        return this.notificationsService.updateConfig(userId, dto);
    }

    @Post('check-triggers')
    async triggerChecks() {
        await this.notificationsService.checkTriggers();
        return { message: 'Triggers checked' };
    }
}
