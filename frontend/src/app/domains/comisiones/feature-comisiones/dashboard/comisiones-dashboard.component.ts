import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComisionesService, ComisionSummary } from '@app/domains/comisiones/data-access/comisiones.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-comisiones-dashboard',
    standalone: true,
    imports: [CommonModule, MatIconModule, FormsModule],
    templateUrl: './comisiones-dashboard.component.html',
    styleUrls: ['./comisiones-dashboard.component.css']
})
export class ComisionesDashboardComponent implements OnInit {
    summary: ComisionSummary | null = null;
    comisiones: any[] = [];

    // Simulator
    simMonto: number = 0;
    simTipo: string = 'Arriendo Mensual';
    simResult: number | null = null;

    constructor(private comisionesService: ComisionesService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        this.comisionesService.getSummary().subscribe((res: ComisionSummary) => {
            this.summary = res;
        });

        this.comisionesService.findAll().subscribe((res: any[]) => {
            this.comisiones = res;
        });
    }

    calculateSim(): void {
        this.comisionesService.calculateProjection(this.simMonto, this.simTipo)
            .subscribe((res: any) => {
                this.simResult = res.comision_estimada;
            });
    }
    viewDetail(com: any): void {
        alert(
            `Detalle de Comisión\n` +
            `-------------------\n` +
            `Cotización: ${com.cotizacion?.codigo || 'N/A'}\n` +
            `Proyecto: ${com.cuenta?.nombreProyecto || 'N/A'}\n` +
            `Tipo: ${com.tipo_operacion}\n` +
            `Monto Base: $${com.monto_base}\n` +
            `Comisión: $${com.monto_comision} (${com.porcentaje_comision}%)\n` +
            `Estado: ${com.estado_pago}`
        );
    }
}
