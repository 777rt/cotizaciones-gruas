import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { ContratosService } from './contratos.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Contrato, EstadoContrato } from './entities/contrato.entity';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';
import { CurrentUser } from '../../shared/common/decorators/current-user.decorator';

@Controller('contratos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContratosController {
    constructor(
        private readonly contratosService: ContratosService,
        @InjectRepository(Contrato)
        private readonly contratosRepository: Repository<Contrato>,
        @InjectRepository(Cotizacion)
        private readonly cotizacionesRepository: Repository<Cotizacion>
    ) { }

    /**
     * Obtener todos los contratos
     */
    @Get()
    @Roles('administrador', 'comercial', 'gerente_comercial', 'finanzas_contabilidad')
    async findAll(@Query() filtros: any) {
        const where: any = {};

        if (filtros.estado) {
            where.estado = filtros.estado;
        }

        return this.contratosRepository.find({
            where,
            relations: ['cotizacionOrigen', 'cotizacionOrigen.cliente', 'creador'],
            order: { created_at: 'DESC' }
        });
    }

    /**
     * Obtener contratos activos (vigentes)
     */
    @Get('activos')
    @Roles('administrador', 'comercial', 'gerente_comercial')
    async findActivos() {
        return this.contratosRepository.find({
            where: { estado: EstadoContrato.VIGENTE },
            relations: ['cotizacionOrigen', 'cotizacionOrigen.cliente', 'cotizacionOrigen.items'],
            order: { fecha_inicio: 'DESC' }
        });
    }

    /**
     * Obtener contrato por ID
     */
    @Get(':id')
    @Roles('administrador', 'comercial', 'gerente_comercial', 'finanzas_contabilidad')
    async findOne(@Param('id') id: number) {
        return this.contratosRepository.findOne({
            where: { id },
            relations: ['cotizacionOrigen', 'cotizacionOrigen.cliente', 'creador']
        });
    }

    /**
     * Crear contrato desde cotización
     */
    @Post('desde-cotizacion/:cotizacionId')
    @Roles('administrador', 'gerente_comercial')
    async crearDesdeCotizacion(
        @Param('cotizacionId') cotizacionId: number,
        @CurrentUser() user: any
    ) {
        const cotizacion = await this.cotizacionesRepository.findOne({
            where: { id: cotizacionId },
            relations: ['cliente']
        });

        if (!cotizacion) {
            throw new Error('Cotización no encontrada');
        }

        return this.contratosService.crearDesdeCotizacion(cotizacion, user.id);
    }
}
