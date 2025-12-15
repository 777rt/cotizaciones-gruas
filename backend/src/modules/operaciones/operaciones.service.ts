import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrdenTrabajo, TipoOrdenTrabajo, EstadoOrden } from './entities/orden-trabajo.entity';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';
import { RegistroHoras } from './entities/registro-horas.entity';

@Injectable()
export class OperacionesService {
    private readonly logger = new Logger(OperacionesService.name);

    constructor(
        @InjectRepository(OrdenTrabajo)
        private readonly ordenesRepository: Repository<OrdenTrabajo>,
        @InjectRepository(RegistroHoras)
        private readonly horasRepository: Repository<RegistroHoras>
    ) { }

    /**
     * Registrar horas de operación
     */
    async registrarHoras(dto: Partial<RegistroHoras>, usuarioId: number): Promise<RegistroHoras> {
        const registro = this.horasRepository.create({
            ...dto,
            reportadoPorId: usuarioId
        });
        return this.horasRepository.save(registro);
    }

    /**
     * Calcular excedentes de horas para facturación
     * Se debe llamar al cierre de mes
     */
    async calcularExcedentes(equipoId: number, mes: number, anio: number, baseHoras: number = 220): Promise<number> {
        // Obtener start/end date del mes
        const fechaInicio = new Date(anio, mes - 1, 1);
        const fechaFin = new Date(anio, mes, 0);

        const registros = await this.horasRepository.createQueryBuilder('log')
            .where('log.equipoId = :equipoId', { equipoId })
            .andWhere('log.fecha BETWEEN :inicio AND :fin', { inicio: fechaInicio, fin: fechaFin })
            .getMany();

        const totalHoras = registros.reduce((sum, r) => sum + Number(r.horas_trabajadas), 0);

        if (totalHoras > baseHoras) {
            const excedente = totalHoras - baseHoras;
            this.logger.log(`[FACTURACION] Equipo ${equipoId} tiene ${excedente} horas de excedente en ${mes}/${anio}`);
            return excedente;
        }

        return 0;
    }

    /**
     * Generar Orden de Trabajo Inicial (Movilización/Entrega) desde Cotización Aprobada
     */
    async generarOrdenInicial(cotizacion: Cotizacion, usuarioId: number): Promise<OrdenTrabajo> {
        // Verificar si ya existe OT de entrega
        const existente = await this.ordenesRepository.findOne({
            where: {
                cotizacion_id: cotizacion.id,
                tipo: TipoOrdenTrabajo.ENTREGA
            }
        });

        if (existente) return existente;

        const count = await this.ordenesRepository.count();
        const year = new Date().getFullYear();
        const codigo = `OT-${year}-${(count + 1).toString().padStart(5, '0')}`;

        const orden = this.ordenesRepository.create({
            codigo,
            tipo: TipoOrdenTrabajo.ENTREGA,
            cotizacion_id: cotizacion.id,
            estado: EstadoOrden.PENDIENTE,
            direccion_origen: 'Bodega Central - Parque Industrial',
            direccion_destino: cotizacion.direccion_obra || 'Dirección de Obra por confirmar',
            instrucciones: `Movilización de equipos para Cotización ${cotizacion.codigo}. Contacto: ${cotizacion.contacto_nombre || 'Jefe de Obra'}`,
            fecha_programada: cotizacion.plazo_entrega ? new Date() : null, // Idealmente parsear plazo_entrega si es fecha
            creado_por_id: usuarioId
        });

        const saved = await this.ordenesRepository.save(orden);
        this.logger.log(`OT Generada: ${saved.codigo} para Cotización ${cotizacion.codigo}`);
        return saved;
    }
}
