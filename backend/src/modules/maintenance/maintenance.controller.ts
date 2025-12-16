import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { MaintenanceService } from './maintenance.service';

@Controller('maintenance')
export class MaintenanceController {
    constructor(private readonly maintenanceService: MaintenanceService) { }

    @Get('backups')
    getBackups() {
        return this.maintenanceService.listBackups();
    }

    @Post('backups')
    createBackup() {
        return this.maintenanceService.createBackup();
    }

    @Post('backups/:id/restore')
    restoreBackup(@Param('id') id: string) {
        return this.maintenanceService.restoreBackup(id);
    }

    @Get('status')
    getStatus() {
        return this.maintenanceService.getSystemStatus();
    }

    @Post('mode')
    setMaintenanceMode(@Body('enabled') enabled: boolean) {
        return this.maintenanceService.setMaintenanceMode(enabled);
    }

    @Get('diagnostics')
    runDiagnostics() {
        return this.maintenanceService.runDiagnostics();
    }
}
