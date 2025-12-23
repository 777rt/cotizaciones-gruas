import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comision, EstadoPagoComision, TipoOperacion } from './entities/comision.entity';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';
import { User } from '../../users/user.entity';

@Injectable()
export class ComisionesService {
    constructor(
        @InjectRepository(Comision)
        private comisionesRepo: Repository<Comision>
    ) { }

    // 1. Panel Resumen
    async getSummary(userId: number, month?: number, year?: number) {
        const date = new Date();
        const currentMonth = month || date.getMonth() + 1;
        const currentYear = year || date.getFullYear();

        const query = this.comisionesRepo.createQueryBuilder('c')
            .where('c.usuario_id = :userId', { userId });

        // Filter by month
        query.andWhere('MONTH(c.fecha_generacion) = :month AND YEAR(c.fecha_generacion) = :year', { month: currentMonth, year: currentYear });

        const comisiones = await query.getMany();

        // Calculate KPIs
        const acumulas = comisiones.filter(c => c.estado_pago !== EstadoPagoComision.ANULADA)
            .reduce((sum, c) => sum + Number(c.monto_comision), 0);

        const pendientes = comisiones.filter(c => c.estado_pago === EstadoPagoComision.CALCULADA || c.estado_pago === EstadoPagoComision.APROBADA)
            .reduce((sum, c) => sum + Number(c.monto_comision), 0);

        // Mock Quota data (should be in a real Config table)
        const metaMensual = 1000000; // 1M CLP example
        const progress = Math.min((acumulas / metaMensual) * 100, 100);

        return {
            acumuladas: acumulas,
            pendientes: pendientes,
            meta: metaMensual,
            progreso_meta: progress,
            mes: currentMonth,
            anio: currentYear
        };
    }

    // 2. Tabla Detalle
    async findAll(userId: number): Promise<Comision[]> {
        return this.comisionesRepo.find({
            where: { usuario_id: userId },
            relations: ['cotizacion', 'cuenta'],
            order: { fecha_generacion: 'DESC' }
        });
    }

    // 3. Calculadora
    calculateProjection(montoNeto: number, tipo: TipoOperacion): number {
        let percentage = 0;
        switch (tipo) {
            case TipoOperacion.ARRIENDO_MENSUAL:
                percentage = 0.02; // 2%
                break;
            case TipoOperacion.SERVICIO_TECNICO:
                percentage = 0.05; // 5%
                break;
            case TipoOperacion.MONTAJE_DESMONTAJE:
                percentage = 0.03; // 3%
                break;
            default:
                percentage = 0.01;
        }
        return montoNeto * percentage; // Simple logic for now
    }

    // Trigger para crear comision desde cotización ganada
    async generateFromCotizacion(cotizacion: Cotizacion, user: User) {
        // Logic to extract values
        const montoNeto = cotizacion.subtotal;

        // Determine type based on items (simplified)
        const tipo = TipoOperacion.ARRIENDO_MENSUAL;

        // Calculate
        const comisionMonto = this.calculateProjection(Number(montoNeto), tipo);

        const comision = this.comisionesRepo.create({
            usuario: user,
            cotizacion: cotizacion,
            cuenta_id: cotizacion.obra_id, // Assuming Linked
            monto_base: montoNeto,
            porcentaje_comision: 2.0, // Hardcoded specific
            monto_comision: comisionMonto,
            tipo_operacion: tipo,
            fecha_generacion: new Date(),
            estado_pago: EstadoPagoComision.CALCULADA
        });

        return this.comisionesRepo.save(comision);
    }
}
