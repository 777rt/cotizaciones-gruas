import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { CommercialService, CustomerSegment, PaymentTerm, DiscountPolicy } from '../../../../features/configuration/services/commercial.service';

@Component({
    selector: 'app-commercial-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatInputModule,
        MatSelectModule,
        MatCheckboxModule,
        MatFormFieldModule,
        FormsModule
    ],
    template: `
    <div class="commercial-container">
        <mat-tab-group>
            <!-- Tab 1: Segments -->
            <mat-tab label="Segmentación B2B">
                <div class="tab-content">
                    <div class="action-header">
                        <button mat-raised-button color="primary" (click)="openSegmentEditor()">+ Nuevo Segmento</button>
                    </div>
                    <table mat-table [dataSource]="segments" class="mat-elevation-z2 w-full mt-4">
                        <ng-container matColumnDef="name">
                            <th mat-header-cell *matHeaderCellDef> Segmento </th>
                            <td mat-cell *matCellDef="let s"> {{ s.name }} (Prio: {{s.priority}}) </td>
                        </ng-container>
                        <ng-container matColumnDef="pricelist">
                            <th mat-header-cell *matHeaderCellDef> Lista de Precio </th>
                            <td mat-cell *matCellDef="let s" class="text-blue-600 font-mono"> {{ s.priceListId | uppercase }} </td>
                        </ng-container>
                        <tr mat-header-row *matHeaderRowDef="['name', 'pricelist']"></tr>
                        <tr mat-row *matRowDef="let row; columns: ['name', 'pricelist'];"></tr>
                    </table>
                </div>
            </mat-tab>

            <!-- Tab 2: Discounts -->
            <mat-tab label="Políticas de Descuento">
                <div class="tab-content">
                    <div class="action-header">
                        <button mat-raised-button color="primary" (click)="openDiscountEditor()">+ Nueva Regla de Volumen</button>
                    </div>
                    <table mat-table [dataSource]="discounts" class="mat-elevation-z2 w-full mt-4">
                        <ng-container matColumnDef="rule">
                            <th mat-header-cell *matHeaderCellDef> Regla </th>
                            <td mat-cell *matCellDef="let d"> 
                                <span class="font-medium">{{ d.name }}</span>
                                <div class="text-xs text-gray-500">Min Qty: {{ d.minQuantity }} | Min Mths: {{ d.minDurationMonths || '-' }}</div>
                            </td>
                        </ng-container>
                        <ng-container matColumnDef="value">
                            <th mat-header-cell *matHeaderCellDef> Valor </th>
                            <td mat-cell *matCellDef="let d" class="font-bold text-green-700"> 
                                {{ d.value }}{{ d.type === 'PERCENTAGE' ? '%' : '' }} 
                                <span *ngIf="d.type === 'FIXED_PRICE'" class="text-xs text-gray-400"> (Fijo)</span>
                            </td>
                        </ng-container>
                         <ng-container matColumnDef="override">
                            <th mat-header-cell *matHeaderCellDef> Prioridad </th>
                            <td mat-cell *matCellDef="let d"> 
                                <mat-icon *ngIf="d.overrideCatalog" class="text-orange-500" title="Sobrescribe Catálogo">priority_high</mat-icon>
                            </td>
                        </ng-container>
                        <tr mat-header-row *matHeaderRowDef="['rule', 'value', 'override']"></tr>
                        <tr mat-row *matRowDef="let row; columns: ['rule', 'value', 'override'];"></tr>
                    </table>

                    <!-- Inline Editor Discount -->
                    <div *ngIf="editingDiscount" class="mt-4 p-4 border rounded bg-gray-50">
                        <div class="grid grid-cols-2 gap-4">
                            <mat-form-field><mat-label>Nombre Regla</mat-label><input matInput [(ngModel)]="currentDiscount.name"></mat-form-field>
                            <mat-form-field><mat-label>Cantidad Min.</mat-label><input matInput type="number" [(ngModel)]="currentDiscount.minQuantity"></mat-form-field>
                            <div class="flex gap-4 items-center">
                                <mat-form-field class="w-1/2">
                                    <mat-label>Tipo</mat-label>
                                    <mat-select [(ngModel)]="currentDiscount.type">
                                        <mat-option value="PERCENTAGE">Porcentaje</mat-option>
                                        <mat-option value="FIXED_PRICE">Precio Fijo</mat-option>
                                    </mat-select>
                                </mat-form-field>
                                <mat-form-field class="w-1/2"><mat-label>Valor</mat-label><input matInput type="number" [(ngModel)]="currentDiscount.value"></mat-form-field>
                            </div>
                            <mat-checkbox [(ngModel)]="currentDiscount.overrideCatalog">Sobrescribir Descuentos de Catálogo</mat-checkbox>
                        </div>
                        <div class="flex justify-end mt-2">
                             <button mat-button (click)="editingDiscount = false">Cancelar</button>
                             <button mat-raised-button color="primary" (click)="saveDiscount()">Guardar</button>
                        </div>
                    </div>
                </div>
            </mat-tab>

            <!-- Tab 3: Payment Terms -->
            <mat-tab label="Términos de Pago y Crédito">
                 <div class="tab-content">
                    <div class="action-header">
                        <button mat-raised-button color="primary" (click)="openTermEditor()">+ Nuevo Término</button>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <mat-card *ngFor="let term of terms" class="term-card">
                            <mat-card-header>
                                <mat-card-title>{{ term.code }}</mat-card-title>
                                <mat-card-subtitle>{{ term.name }}</mat-card-subtitle>
                            </mat-card-header>
                            <mat-card-content class="pt-2 text-sm">
                                <div class="flex justify-between"><span>Días Crédito:</span> <strong>{{ term.days }}</strong></div>
                                <div class="flex justify-between"><span>Mora:</span> <strong class="text-red-600">{{ term.lateFeePercent }}%</strong></div>
                                <div *ngIf="term.requiresApproval" class="mt-2 text-orange-600 flex items-center gap-1">
                                    <mat-icon inline>gavel</mat-icon> Requiere Aprobación Financiera
                                </div>
                            </mat-card-content>
                        </mat-card>
                    </div>
                </div>
            </mat-tab>
        </mat-tab-group>
    </div>
  `,
    styles: [`
    .commercial-container { padding-top: 1rem; }
    .tab-content { padding: 1.5rem 0; }
    .term-card { border-left: 4px solid #3f51b5; }
  `]
})
export class CommercialManagerComponent implements OnInit {
    segments: CustomerSegment[] = [];
    terms: PaymentTerm[] = [];
    discounts: DiscountPolicy[] = [];

    editingDiscount = false;
    currentDiscount: Partial<DiscountPolicy> = {};

    constructor(private commService: CommercialService) { }

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.commService.getSegments().subscribe(d => this.segments = d);
        this.commService.getTerms().subscribe(d => this.terms = d);
        this.commService.getDiscounts().subscribe(d => this.discounts = d);
    }

    openSegmentEditor() { alert('Funcionalidad de edición de segmentos completa PRONTO.'); }
    openTermEditor() { alert('Editor de términos PRONTO.'); }

    openDiscountEditor() {
        this.currentDiscount = { type: 'PERCENTAGE', overrideCatalog: false };
        this.editingDiscount = true;
    }

    saveDiscount() {
        this.commService.saveDiscount(this.currentDiscount).subscribe(() => {
            this.editingDiscount = false;
            this.loadData();
        });
    }
}
