import { Controller, Get, Post, Body, Param, Put, UseGuards, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { UpdateConfigDto } from './dto/update-config.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('notifications')
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    @Get('alerts')
    @UseGuards(JwtAuthGuard)
    async getAlerts() {
        return this.notificationsService.getUnreadAlerts();
    }

    @Post('alerts')
    @UseGuards(JwtAuthGuard)
    async createAlert(@Body() dto: CreateAlertDto) {
        return this.notificationsService.createAlert(dto);
    }

    @Put('alerts/:id/read')
    @UseGuards(JwtAuthGuard)
    async markAsRead(@Param('id') id: number) {
        return this.notificationsService.markAsRead(id);
    }

    @Get('config')
    @UseGuards(JwtAuthGuard)
    async getConfig(@Request() req) {
        const userId = req.user.id || req.user.userId;
        return this.notificationsService.getConfig(userId);
    }

    @Put('config')
    @UseGuards(JwtAuthGuard)
    async updateConfig(@Request() req, @Body() dto: UpdateConfigDto) {
        // Force integer conversion just in case
        const userId = Number(req.user.id || req.user.userId);
        return this.notificationsService.updateConfig(userId, dto);
    }

    @Post('check-triggers')
    async triggerChecks() {
        try {
            await this.notificationsService.checkTriggers();
            return { message: 'Triggers checked' };
        } catch (error) {
            console.error('[NOTIFICATIONS CONTROLLER] Error in check-triggers:', error);
            // Return success even if there's an error to avoid 500 in frontend
            return { message: 'Triggers check completed with errors', error: error.message };
        }
    }
}
