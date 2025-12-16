import { Controller, Get, Post, Body, Patch, Param, Delete, Query, BadRequestException, Res } from '@nestjs/common';
import { Response } from 'express';
import { SystemConfigService } from './system-config.service';
import { CreateSystemConfigDto } from './dto/create-system-config.dto';
import { UpdateSystemConfigDto } from './dto/update-system-config.dto';
import { ConfigScope } from './entities/system-config.entity';

@Controller('system-config')
export class SystemConfigController {
  constructor(private readonly systemConfigService: SystemConfigService) { }

  @Post()
  create(@Body() createSystemConfigDto: CreateSystemConfigDto) {
    return this.systemConfigService.create(createSystemConfigDto);
  }

  @Post('restart')
  restartServices() {
    return this.systemConfigService.restartServices();
  }

  @Post('clear-cache')
  clearCache() {
    return this.systemConfigService.clearCache();
  }

  @Get('system-metrics')
  getSystemMetrics() {
    return this.systemConfigService.getSystemMetrics();
  }

  @Get('network-info')
  getNetworkInfo() {
    return this.systemConfigService.getNetworkInfo();
  }

  @Get('network-config')
  getNetworkConfig() {
    return this.systemConfigService.getNetworkConfig();
  }

  @Post('network-config')
  saveNetworkConfig(@Body() config: any) {
    return this.systemConfigService.saveNetworkConfig(config);
  }

  @Get('network-test')
  testNetworkConnection() {
    return this.systemConfigService.testNetworkConnection();
  }

  @Get('security-config')
  getSecurityConfig() {
    return this.systemConfigService.getSecurityConfig();
  }

  @Post('security-config')
  saveSecurityConfig(@Body() config: any) {
    return this.systemConfigService.saveSecurityConfig(config);
  }

  @Post('backup/create')
  createBackup(@Body() body: any) {
    return this.systemConfigService.createBackup(body.type, body.userId);
  }

  @Get('backups')
  getBackups(@Query('limit') limit?: number) {
    return this.systemConfigService.getBackups(limit ? Number(limit) : 10);
  }

  @Get('backup/last')
  getLastBackup() {
    return this.systemConfigService.getLastBackup();
  }

  @Get('backup/:id/download')
  async downloadBackup(@Param('id') id: string, @Res({ passthrough: false }) res: Response) {
    return this.systemConfigService.downloadBackup(id, res);
  }

  @Delete('backup/:id')
  deleteBackup(@Param('id') id: string) {
    return this.systemConfigService.deleteBackup(id);
  }

  @Post('save')
  saveConfig(@Body() createSystemConfigDto: CreateSystemConfigDto) {
    return this.systemConfigService.saveConfig(createSystemConfigDto);
  }

  @Get()
  findAll(
    @Query('scope') scope?: ConfigScope,
    @Query('scopeId') scopeId?: number
  ) {
    // If we want ALL values for a scope (including inherited), this logic needs to be smarter in handling bulk resolution.
    // For now, findAll returns the RAW rows for that scope.
    // The frontend logic usually requests a "tree" of configs. 
    // Usually admin panel loads ALL keys, and for each key, it resolves the value.
    // Or we provide a bulk resolved endpoint. 
    // For simplicity, I will stick to findAll returning raw rows, and maybe add a bulk resolve if needed.
    return this.systemConfigService.findAll(scope, scopeId ? Number(scopeId) : undefined);
  }

  @Get('resolved/:key')
  getResolved(
    @Param('key') key: string,
    @Query('scope') scope?: ConfigScope,
    @Query('scopeId') scopeId?: number
  ) {
    return this.systemConfigService.getResolvedValue(key, scope || ConfigScope.DEFAULT, scopeId ? Number(scopeId) : 0);
  }

  @Delete('override')
  deleteOverride(
    @Query('key') key: string,
    @Query('scope') scope: ConfigScope,
    @Query('scopeId') scopeId: number
  ) {
    if (!key || !scope) throw new BadRequestException("Key and Scope required");
    return this.systemConfigService.deleteOverride(key, scope, Number(scopeId) || 0);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.systemConfigService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSystemConfigDto: UpdateSystemConfigDto) {
    return this.systemConfigService.update(id, updateSystemConfigDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.systemConfigService.remove(id);
  }
}
