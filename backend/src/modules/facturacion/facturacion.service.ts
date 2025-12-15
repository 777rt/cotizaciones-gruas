import { Injectable, Logger } from '@nestjs/common';
import { GenerarFacturaDesdeCotizacionDto } from './dto/generar-factura.dto';

@Injectable()
export class FacturacionService {
    private readonly logger = new Logger(FacturacionService.name);

    /**
     * Simulación de generación de pre-factura o integración contable
     */
    async generarPreFactura(dto: GenerarFacturaDesdeCotizacionDto) {
        this.logger.log(`Generando pre-factura desde Cotización ID ${dto.cotizacion_id}`);
        this.logger.log(`Cliente ID: ${dto.cliente_id} | Monto Total: ${dto.monto_total}`);

        // Aquí iría la lógica real de insertar en tabla de Facturas o llamar API externa (SI)
        // Por ahora retornamos un simulacro de éxito
        return {
            success: true,
            mensaje: 'Pre-factura generada correctamente',
            folio_temporal: `PRE-${Date.now()}`,
            datos: dto
        };
    }
}
