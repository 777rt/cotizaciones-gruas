import { Controller, Get, Post, Body, Put, Param, Patch, Query, ParseIntPipe, UseGuards, Delete } from '@nestjs/common';
import { EquiposService } from './equipos.service';
import { CreateEquipoDto } from './dtos/create-equipo.dto';
import { UpdateEquipoDto } from './dtos/update-equipo.dto';
import { CreateConfiguracionEquipoDto } from './dtos/create-configuracion-equipo.dto';
import { UpdateConfiguracionEquipoDto } from './dtos/update-configuracion-equipo.dto';
import { CreateMantenimientoDto } from './dtos/create-mantenimiento.dto';
import { UpdateMantenimientoDto } from './dtos/update-mantenimiento.dto';
import { EstadoEquipo } from './entities/equipo.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/user.entity';
import { CreateUbicacionDto } from './dtos/create-ubicacion.dto';
import { CreateMovimientoDto } from './dtos/create-movimiento.dto';
import { UpdateMovimientoEstadoDto } from './dtos/update-movimiento-estado.dto';
import { CreateReservaDto } from './dtos/create-reserva.dto';

@Controller('equipos')
@UseGuards(JwtAuthGuard)
export class EquiposController {
  constructor(private readonly equiposService: EquiposService) { }

  @Post()
  create(@Body() createEquipoDto: CreateEquipoDto, @GetUser() user: User) {
    return this.equiposService.create(createEquipoDto, user);
  }

  @Get()
  findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('tipo') tipo?: string,
    @Query('estado') estado?: string
  ) {
    return this.equiposService.findAll(page, limit, search, tipo, estado);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEquipoDto: UpdateEquipoDto,
    @GetUser() user: User
  ) {
    return this.equiposService.update(id, updateEquipoDto, user);
  }

  @Patch(':id/status')
  changeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('estado') estado: EstadoEquipo,
    @GetUser() user: User
  ) {
    return this.equiposService.changeStatus(id, estado, user);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.equiposService.remove(id, user);
  }

  // --- Endpoints de Configuración Técnica ---

  @Post(':id/configuracion')
  createConfiguracion(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateConfiguracionEquipoDto
  ) {
    return this.equiposService.createConfiguracion(id, dto);
  }

  @Get(':id/configuracion')
  getConfiguracion(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.getConfiguracion(id);
  }

  @Patch(':id/configuracion')
  updateConfiguracion(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateConfiguracionEquipoDto
  ) {
    return this.equiposService.updateConfiguracion(id, dto);
  }

  @Delete(':id/configuracion')
  deleteConfiguracion(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.deleteConfiguracion(id);
  }

  // --- Endpoints de Mantenimiento ---

  @Post(':id/mantenimientos')
  createMantenimiento(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateMantenimientoDto
  ) {
    return this.equiposService.createMantenimiento(id, dto);
  }

  @Get(':id/mantenimientos')
  getMantenimientos(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.getMantenimientos(id);
  }

  @Patch('mantenimientos/:id')
  updateMantenimiento(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMantenimientoDto
  ) {
    return this.equiposService.updateMantenimiento(id, dto);
  }

  @Delete('mantenimientos/:id')
  deleteMantenimiento(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.removeMantenimiento(id);
  }

  // --- Endpoints de Ubicaciones ---

  // Rutas estáticas PRIMERO (antes de las rutas con parámetros)
  @Get('ubicaciones/activas')
  getAllUbicacionesActivas() {
    return this.equiposService.getAllUbicacionesActivas();
  }

  @Get(':id/ubicacion')
  getUbicacionActiva(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.getUbicacionActiva(id);
  }

  @Get(':id/ubicaciones')
  getUbicaciones(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.getUbicaciones(id);
  }

  @Post(':id/ubicacion')
  createUbicacion(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateUbicacionDto
  ) {
    return this.equiposService.createUbicacion(id, dto);
  }

  @Patch(':id/ubicacion/cerrar')
  cerrarUbicacion(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.cerrarUbicacion(id);
  }

  // --- Endpoints de Eventos ---

  // Rutas estáticas PRIMERO
  @Get('eventos/proximos')
  getEventosProximos(@Query('limite') limite?: number) {
    return this.equiposService.getEventosProximos(limite);
  }

  @Get(':id/eventos')
  getEventos(
    @Param('id', ParseIntPipe) id: number,
    @Query('fechaDesde') fechaDesde?: string,
    @Query('fechaHasta') fechaHasta?: string
  ) {
    const desde = fechaDesde ? new Date(fechaDesde) : undefined;
    const hasta = fechaHasta ? new Date(fechaHasta) : undefined;
    return this.equiposService.getEventos(id, desde, hasta);
  }

  // --- Endpoints de Movimientos ---

  @Get(':id/movimientos')
  getMovimientos(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.getMovimientos(id);
  }

  @Post(':id/movimientos')
  createMovimiento(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateMovimientoDto
  ) {
    return this.equiposService.createMovimiento(id, dto);
  }

  @Patch('movimientos/:movimientoId/estado')
  updateMovimientoEstado(
    @Param('movimientoId', ParseIntPipe) movimientoId: number,
    @Body() dto: UpdateMovimientoEstadoDto
  ) {
    return this.equiposService.updateMovimientoEstado(movimientoId, dto);
  }

  // --- Endpoints de Reservas ---

  @Get(':id/reservas')
  getReservas(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.getReservas(id);
  }

  @Post(':id/reservas')
  createReserva(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateReservaDto
  ) {
    return this.equiposService.createReserva(id, dto);
  }
}

