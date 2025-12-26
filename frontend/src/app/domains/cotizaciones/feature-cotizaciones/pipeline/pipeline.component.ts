import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { Router } from '@angular/router';
import { CotizacionesService, Cotizacion } from '@app/domains/cotizaciones/data-access/cotizaciones.service';

export interface DecisionMaker {
    role: 'Jefe Obra' | 'Calculista' | 'G. Finanzas' | 'Adquisiciones';
    name: string;
    contact?: string;
    status: 'Favor' | 'Contra' | 'Neutro';
}

export interface Task {
    id: string;
    title: string;
    completed: boolean;
    dueDate: Date;
}

export interface Opportunity {
    id: string;
    originalId: number; // ID real de la cotización
    clientName: string;
    projectName: string;

    // Valores Financieros
    totalValue: number;
    monthlyRental: number;
    oneTimeServices: number;

    // Parámetros Técnicos y Obra
    craneModel?: string;
    location: string;
    techSpecs?: string;

    // Inteligencia Comercial
    probability: number;
    decisionMakers: DecisionMaker[];
    competitors: string[];

    // Gestión y Alertas
    status: 'cold' | 'warm' | 'hot' | 'stagnant';
    daysInStage: number;
    lastActivity: string;
    tags?: string[];

    // Detalle
    tasks: Task[];
    versions: number;
    ordenCompra?: string; // Para lógica de Logística
}

export interface PipelineColumn {
    id: string;
    title: string;
    icon: string;
    description: string;
    colorClass: string;
    baseProbability: number;
    items: Opportunity[];
}

@Component({
    selector: 'app-pipeline',
    standalone: true,
    imports: [
        CommonModule,
        DragDropModule,
        MatIconModule,
        MatButtonModule,
        MatTooltipModule,
        MatProgressBarModule,
        MatChipsModule,
        MatBadgeModule
    ],
    templateUrl: './pipeline.component.html',
    styleUrls: ['./pipeline.component.css']
})
export class PipelineComponent implements OnInit {

    // KPIs Calculados
    avgTicketSize: number = 0;
    salesVelocity: number = 0;
    churnRate: number = 12; // Valor hardcodeado por ahora

    // Columnas del Pipeline (Estados Mapeados)
    columns: PipelineColumn[] = [
        {
            id: 'QUALIFICATION',
            title: 'Calificación',
            icon: 'filter_alt',
            description: 'MQL a SQL. Validación BANT.',
            colorClass: 'col-gray',
            baseProbability: 10,
            items: []
        },
        {
            id: 'DIAGNOSIS',
            title: 'Diag. Técnico',
            icon: 'engineering',
            description: 'Estudio de cargas y planos.',
            colorClass: 'col-blue',
            baseProbability: 30,
            items: []
        },
        {
            id: 'PROPOSAL',
            title: 'Propuesta',
            icon: 'description',
            description: 'Cotización enviada.',
            colorClass: 'col-indigo',
            baseProbability: 50,
            items: []
        },
        {
            id: 'NEGOTIATION',
            title: 'Negociación',
            icon: 'handshake',
            description: 'Ajustes y términos.',
            colorClass: 'col-purple',
            baseProbability: 75,
            items: []
        },
        {
            id: 'CLOSING',
            title: 'Cierre',
            icon: 'gavel',
            description: 'Firma y permisos.',
            colorClass: 'col-orange',
            baseProbability: 90,
            items: []
        },
        {
            id: 'LOGISTICS',
            title: 'Logística',
            icon: 'local_shipping',
            description: 'Coordinación despacho.',
            colorClass: 'col-green',
            baseProbability: 100,
            items: []
        }
    ];

    constructor(private cotizacionesService: CotizacionesService,
        private router: Router) { }

    ngOnInit() {
        this.loadOpportunities();
    }

    createOpportunity() {
        this.router.navigate(['/comercial/cotizador']);
    }

    loadOpportunities() {
        this.cotizacionesService.getAll().subscribe({
            next: (data: any) => {
                // Asumiendo que data es paginado o array directo. Ajustar según respuesta real.
                const cotizaciones = Array.isArray(data) ? data : data.data || [];

                // Limpiar columnas
                this.columns.forEach(col => col.items = []);

                // Variables para cálculo de Churn Rate Exclusivamente
                let wonCount = 0;
                let lostCount = 0;

                cotizaciones.forEach((cot: Cotizacion) => {
                    const estado = cot.estado ? cot.estado.toLowerCase() : 'borrador';

                    // 1. Distribuir en Pipeline Visual (Solo activas o ganadas recientes)
                    // Filtramos las perdidas del tablero visual si se desea, o las ponemos en una columna 'Lost' oculta.
                    // Por ahora, el distribuidor las intentará poner, pero si no machean, se ignoran visualmente.
                    const opp = this.mapCotizacionToOpportunity(cot);
                    this.distributeOpportunity(opp, cot.estado);

                    // 2. Calcular Estadísticas Históricas (Churn Rate)
                    if (['aprobada', 'aceptada', 'cerrada'].includes(estado)) {
                        wonCount++;
                    } else if (['perdida', 'rechazada', 'vencida'].includes(estado)) {
                        lostCount++;
                    }
                });

                // 3. Finalizar Cálculo de Churn Rate
                const totalClosed = wonCount + lostCount;
                this.churnRate = totalClosed > 0 ? Math.round((lostCount / totalClosed) * 100) : 0;

                this.recalculateKPIs();
            },
            error: (err: any) => console.error('Error cargando pipeline:', err)
        });
    }

    mapCotizacionToOpportunity(cot: Cotizacion): Opportunity {
        // Cálculo de días en etapa (aprox con updated_at o created_at)
        // Nota: Cotizacion interface no tiene updated_at explicito en frontend, usar fecha_emision si no existe
        const lastDate = new Date(cot.fecha_emision);
        const diffTime = Math.abs(Date.now() - lastDate.getTime());
        const daysDiff = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Determinar Status "Caliente/Frio"
        let status: 'cold' | 'warm' | 'hot' | 'stagnant' = 'warm';
        if (daysDiff > 30) status = 'stagnant';
        else if (daysDiff < 7) status = 'hot';

        // Formato Activity
        const activityStr = daysDiff === 0 ? 'Hoy' : `${daysDiff}d`;

        // Mapeo de OneTimeServices
        // Si no existen en la interfaz frontend, asumimos 0 o mapeamos de 'total - mensual * meses'
        const serviciosUnicos = 0; // Ajustar si el campo existe en Cotizacion frontend

        return {
            id: cot.id.toString(),
            originalId: cot.id,
            clientName: cot.cliente?.razon_social || cot.cliente_razon_social || 'Cliente Sin Nombre',
            projectName: cot.obra_id ? `Obra #${cot.obra_id}` : (cot.direccion_obra || 'Proyecto'),
            totalValue: Number(cot.total) || 0,
            monthlyRental: Number(cot.tarifa_mensual) || 0,
            oneTimeServices: serviciosUnicos,
            craneModel: cot.modelo_grua || cot.tipo_grua,
            location: cot.direccion_obra || 'Sin ubicación',
            techSpecs: cot.capacidad_grua ? `${cot.capacidad_grua} tons` : undefined,
            probability: 0, // Se asigna al distribuir
            decisionMakers: [], // No hay dato real aun
            competitors: [], // No hay dato real aun
            status: status,
            daysInStage: daysDiff,
            lastActivity: activityStr,
            tags: cot.etiqueta_interna ? [cot.etiqueta_interna] : [],
            tasks: [],
            versions: cot.version || 1,
            ordenCompra: cot.orden_compra_cliente
        };
    }

    distributeOpportunity(opp: Opportunity, estadoBackend: string) {
        // Normalizar estado backend a minusculas
        const estado = estadoBackend ? estadoBackend.toLowerCase() : 'borrador';

        let targetColId = 'QUALIFICATION'; // Default

        // Lógica de Mapeo
        if (estado === 'borrador' || estado === 'draft') targetColId = 'QUALIFICATION';
        else if (estado === 'en_evaluacion' || estado === 'observada' || estado === 'revision_interna') targetColId = 'DIAGNOSIS';
        else if (estado === 'validada_tecnica' || estado === 'generada' || estado === 'enviada') targetColId = 'PROPOSAL';
        else if (estado === 'negociacion' || estado === 'cliente_revisando') targetColId = 'NEGOTIATION';
        else if (estado === 'aprobada' || estado === 'aceptada' || estado === 'cerrada') {
            // Si tiene Orden de Compra, va a Logística, si no, a Cierre
            if (opp.ordenCompra) targetColId = 'LOGISTICS';
            else targetColId = 'CLOSING';
        }
        // Otros estados como 'rechazada' o 'vencida' podrían ir a una columna 'Lost' o filtrarse.
        // Por ahora los ignoramos o los dejamos en Calificación si no machean.

        const col = this.columns.find(c => c.id === targetColId);
        if (col) {
            opp.probability = col.baseProbability; // Set default probability
            col.items.push(opp);
        }
    }

    recalculateKPIs() {
        let totalValue = 0;
        let count = 0;
        let totalDays = 0;

        this.columns.forEach(col => {
            col.items.forEach(item => {
                totalValue += item.totalValue;
                count++;
                totalDays += item.daysInStage; // Simplificación para velocidad
            });
        });

        this.avgTicketSize = count > 0 ? totalValue / count : 0;
        this.salesVelocity = count > 0 ? Math.round(totalDays / count) : 0;
    }

    drop(event: CdkDragDrop<Opportunity[]>) {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            const opportunity = event.previousContainer.data[event.previousIndex];
            const targetColDef = this.columns.find(c => c.items === event.container.data);

            if (targetColDef) {

                // 1. VALIDACIÓN DE INVENTARIO
                if (targetColDef.id === 'CLOSING' || targetColDef.id === 'LOGISTICS') {
                    if (!opportunity.craneModel) {
                        alert(`⛔ BLOQUEO: No se puede cerrar sin asignar un modelo de grúa.`);
                        return;
                    }
                }

                // 2. CHECKLIST DE SEGURIDAD
                if (targetColDef.id === 'LOGISTICS') {
                    // Simulación simple ya que no tenemos techSpecs detallado en Cotizacion frontend interface
                    // Aquí idealmente verificaríamos documentos reales
                }

                // Actualizar Probabilidad
                opportunity.probability = targetColDef.baseProbability;

                // Tareas Automáticas
                this.runStageAutomation(opportunity, targetColDef.id);
            }

            // Resetear contador
            opportunity.daysInStage = 0;
            opportunity.status = 'warm';

            transferArrayItem(
                event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex,
            );

            this.recalculateKPIs();

            // TODO: Aquí llamaríamos a this.cotizacionesService.updateEstado(opportunity.originalId, nuevoEstado)
            console.log('TODO: Sincronizar nuevo estado con Backend', opportunity.originalId, targetColDef?.id);
        }
    }

    runStageAutomation(opportunity: Opportunity, stageId: string) {
        if (stageId === 'DIAGNOSIS') {
            opportunity.tasks.push({
                id: Date.now().toString(),
                title: '⚡ Auto: Solicitar planos',
                completed: false,
                dueDate: new Date(Date.now() + 86400000 * 2)
            });
        }
        else if (stageId === 'CLOSING') {
            opportunity.tasks.push({
                id: Date.now().toString(),
                title: '⚡ Auto: Solicitar RUT',
                completed: false,
                dueDate: new Date(Date.now() + 86400000)
            });
        }
    }

    getTotalValue(items: Opportunity[]): number {
        return items.reduce((sum, item) => sum + item.totalValue, 0);
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'hot': return 'primary';
            case 'warm': return 'accent';
            case 'stagnant': return 'warn';
            default: return '';
        }
    }

    sendToSign(event: Event, opportunity: Opportunity) {
        event.stopPropagation();
        if (!opportunity.projectName || !opportunity.clientName) return;
        const confirmSend = confirm(`📝 ¿Enviar contrato para ${opportunity.projectName} a firma digital (DocuSign)?`);
        if (confirmSend) {
            alert(`✅ Contrato enviado a ${opportunity.clientName}. Esperando firma...`);
            opportunity.status = 'hot';
        }
    }
}
