import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contrato, EstadoContrato } from './entities/contrato.entity';
import { Cotizacion } from '../../cotizaciones/entities/cotizacion.entity';

@Injectable()
export class ContratosService {
    constructor(
        @InjectRepository(Contrato)
        private readonly contratosRepository: Repository<Contrato>
    ) { }

    /**
     * Generar contrato borrador desde una cotización aprobada
     */
    async crearDesdeCotizacion(cotizacion: Cotizacion, usuarioId: number): Promise<Contrato> {
        // Verificar si ya existe
        const existente = await this.contratosRepository.findOne({
            where: { cotizacion_origen_id: cotizacion.id }
        });

        if (existente) return existente;

        // Generar Código
        const count = await this.contratosRepository.count();
        const year = new Date().getFullYear();
        const codigo = `CON-${year}-${(count + 1).toString().padStart(4, '0')}`;

        // Mapeo de Datos
        const contrato = this.contratosRepository.create({
            codigo,
            cotizacion_origen_id: cotizacion.id,
            estado: EstadoContrato.BORRADOR,
            created_at: new Date(),
            creado_por_id: usuarioId,

            // Datos Snapshot
            datos_cliente: cotizacion.cliente, // Asumiendo que viene cargado
            datos_proveedor: {
                razon_social: 'Grúas Torre S.A.',
                rut: '99.999.999-K',
                direccion: 'Av. Industrial 1234'
            },

            // Condiciones
            fecha_inicio: new Date(), // Hoy o fecha específica
            // fecha_termino: cotizacion.tiempo_estimado ? ... : null,
            duracion_minima_dias: 30, // Default o extraer de cotizacion

            // Financiero
            monto_mensual_neto: cotizacion.total, // O subtotal dependiendo de lógica
            moneda: cotizacion.moneda || 'CLP',

            // Legal
            clausulas_legales: this.generarClausulasEstandar(cotizacion)
        });

        return this.contratosRepository.save(contrato);
    }

    private generarClausulasEstandar(cotizacion: Cotizacion): string {
        return `CLÁUSULA DE RESPONSABILIDAD DEL ARRENDATARIO (USO Y DAÑO)

1. MANTENIMIENTO Y CONSERVACIÓN:
El ARRENDATARIO asume la total responsabilidad de asegurar el perfecto estado de conservación, limpieza y mantenimiento diario de los equipos arrendados. Cualquier deterioro producto de uso indebido, sobrecarga, negligencia o falta de mantenimiento básico será responsabilidad exclusiva del ARRENDATARIO.

2. PÉRDIDA, ROBO O HURTO:
En caso de pérdida, hurto, robo o destrucción total del equipo, el ARRENDATARIO deberá pagar al ARRENDADOR el 100% del valor de reposición del equipo (Valor Nuevo), sin perjuicio del pago de los arriendos devengados hasta la fecha de pago de dicha indemnización.

3. DAÑOS Y REPARACIONES:
El ARRENDATARIO será responsable de todos los gastos por daños y reparaciones derivados de su operación. Queda estrictamente prohibido al ARRENDATARIO realizar reparaciones, modificaciones o alteraciones a los equipos sin la autorización previa y por escrito del ARRENDADOR. Toda intervención no autorizada invalidará cualquier garantía y los costos de normalización serán de cargo del ARRENDATARIO.

4. INCUMPLIMIENTO Y PENALIZACIONES:
${cotizacion.clausula_penalizaciones || 'Según normativa vigente.'}

5. SUSTITUCIÓN DE EQUIPO:
${cotizacion.clausula_sustitucion || 'El arrendador podrá sustituir el equipo por causa mayor.'}`;
    }
}
