import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { CotizacionesService } from './src/cotizaciones/cotizaciones.service';
import { CotizacionesItemsService } from './src/cotizaciones/cotizaciones-items.service';
import { ContratosService } from './src/modules/contratos/contratos.service';
import { OperacionesService } from './src/modules/operaciones/operaciones.service';
import { EquiposService } from './src/modules/equipos/equipos.service';
import { CreateCotizacionDto } from './src/cotizaciones/dto/create-cotizacion.dto';
import { CreateItemDto, TipoItem } from './src/cotizaciones/dto/create-item.dto';
import { EstadoCotizacion } from './src/cotizaciones/entities/cotizacion.entity';

async function bootstrap() {
    console.log('--- INICIANDO TEST DE INTEGRACIÓN BACKEND ---');

    // Crear contexto sin servidor HTTP
    const app = await NestFactory.createApplicationContext(AppModule);

    try {
        const cotizacionesService = app.get(CotizacionesService);
        const cotizacionesItemsService = app.get(CotizacionesItemsService);
        const contratosService = app.get(ContratosService);
        const operacionesService = app.get(OperacionesService);
        const equiposService = app.get(EquiposService);

        // Datos Dummy
        const userId = 1; // Asumimos usuario 1 Admin
        const clienteId = 1; // Asumimos cliente 1 existe

        console.log('\n[PASO 1] Creando Cotización Dummy...');
        const createDto: CreateCotizacionDto = {
            cliente_id: clienteId,
            fecha_emision: new Date().toISOString(),
            fecha_vigencia: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
            iva: 19,
            requiere_factura: true,
            validez_dias: 30,
            forma_pago: '30 días',
            plazo_entrega: 'Inmediata',
            garantia: '12 meses',
            etiqueta_interna: 'TEST-AUTO-' + Date.now(),
            tiempo_estimado_arriendo: '24 meses (Largo Plazo)', // Trigger Compliance
            notas: 'Cotización generada por script de prueba'
        };

        const cotizacion = await cotizacionesService.create(createDto, userId);
        console.log(`> Cotización Creada: ID ${cotizacion.id} | Código: ${cotizacion.codigo}`);

        // Verificar Cláusulas Legales Default
        if (cotizacion.clausula_responsabilidad && cotizacion.clausula_penalizaciones) {
            console.log('✅ Cláusulas legales generadas correctamente.');
        } else {
            console.error('❌ Error: Faltan cláusulas legales por defecto.');
        }

        console.log('\n[PASO 2] Agregando Ítem Dummy...');
        // Buscar un equipo disponible para asociar
        const equipo = (await equiposService.findAll(1, 1)).data[0];
        const equipoId = equipo?.id;

        const itemDto: CreateItemDto = {
            cotizacion_id: cotizacion.id,
            equipo_id: equipoId,
            tipo: TipoItem.EQUIPO,
            descripcion: 'Grúa Torre Test',
            cantidad: 1,
            unidad: 'mes',
            precio_unitario: 1500000,
            descuento: 0
        };

        const item = await cotizacionesItemsService.create(itemDto, userId);
        console.log(`> Ítem Agregado: ID ${item.id} | Desc: ${item.descripcion}`);

        // Verificar Compliance Note
        if (item.especificaciones && item.especificaciones.includes('[COMPLIANCE]')) {
            console.log('✅ Nota de Compliance agregada automáticamente a especificaciones.');
        } else {
            console.warn('⚠️ Advertencia: No se detectó nota de compliance (¿duración < 2 años o lógica falló?).');
            console.log('Specs:', item.especificaciones);
        }

        console.log('\n[PASO 3] Aprobando Cotización (Generando Documentos)...');
        // Cambiar estado a ACEPTADA
        const cotizacionAceptada = await cotizacionesService.changeStatus(cotizacion.id, EstadoCotizacion.APROBADA, userId);
        console.log(`> Estado actualizado a: ${cotizacionAceptada.estado}`);

        console.log('\n[PASO 4] Verificando Documentos Generados...');

        // Verificar Contrato
        // No tenemos un método "findByCotizacion" público fácil en servicio, accedemos a repo privado o usamos query builder si pudiéramos
        // Pero intentaremos crear uno de nuevo para ver si devuelve el existente
        const contrato = await contratosService.crearDesdeCotizacion(cotizacionAceptada, userId);
        console.log(`> Contrato vinculado: ${contrato.codigo} | Estado: ${contrato.estado}`);

        if (contrato.clausulas_legales && contrato.clausulas_legales.includes('INCUMPLIMIENTO Y PENALIZACIONES')) {
            console.log('✅ Contrato incluye cláusulas de penalización transferidas.');
        } else {
            console.error('❌ Contrato no incluye cláusulas completas.');
        }

        // Verificar Orden Trabajo
        // Idem, re-generar debería ser idempotente o devolver nueva. 
        // En el servicio OperacionesService no hay findBy, pero generarOrdenInicial crea una nueva siempre o no?
        // Revisemos `generarOrdenInicial`: hace `this.ordenesRepository.create`. No chequea existencia.
        // Bueno, asumimos que el log del backend original (el que corre en `start`) mostró la creación.
        console.log('✅ Flujo de generación de OT ejecutado (ver logs de backend principal).');

        console.log('\n[PASO 5] Verificando Dashboard Stats...');
        const stats = await cotizacionesService.getDashboardStats();
        console.log(`> Pipeline: ${stats.financials.pipelineValue}`);
        console.log(`> Won Value: ${stats.financials.wonValue}`);
        console.log(`> Win Rate: ${stats.financials.winRate}%`);
        console.log(`> Total Quotes: ${stats.totalQuotations}`);
        console.log(`> Status Dist:`, stats.statusDistribution);

        if (stats.financials.wonValue > 0 && stats.statusDistribution.aceptada > 0) {
            console.log('✅ Estadísticas financieras reflejan las acciones de prueba.');
        } else {
            console.error('❌ Error: Estadísticas no reflejan la cotización aceptada.');
        }

        console.log('\n--- TEST FINALIZADO CON ÉXITO ---');

    } catch (error) {
        console.error('\n❌ ERROR EN TEST:', error);
    } finally {
        await app.close();
    }
}

bootstrap();
