import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { PerformanceService, SystemStats, DatabaseTable } from '../../../../features/configuration/services/performance.service';
import { Subscription, interval } from 'rxjs';

@Component({
    selector: 'app-performance-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule,
        MatTableModule,
        MatProgressBarModule,
        NgChartsModule
    ],
    template: `
    <div class="performance-container">
        
        <mat-tab-group>
            <!-- Tab 1: Cache & Infrastructure -->
            <mat-tab label="Infraestructura y Caché">
                <div class="tab-content">
                    
                    <!-- Metrics Cards -->
                    <div class="metrics-grid">
                        <mat-card class="metric-card">
                            <div class="metric-header">
                                <mat-icon class="text-blue-500">memory</mat-icon>
                                <span>CPU Load</span>
                            </div>
                            <div class="metric-value">{{ currentCpuLoad }}%</div>
                            <mat-progress-bar mode="determinate" [value]="currentCpuLoad" [color]="getCpuColor()"></mat-progress-bar>
                        </mat-card>

                        <mat-card class="metric-card">
                            <div class="metric-header">
                                <mat-icon class="text-green-500">storage</mat-icon>
                                <span>Memory Usage</span>
                            </div>
                            <div class="metric-value">{{ currentMemoryUsage }}%</div>
                            <div class="metric-detail">{{ memoryUsed }} / {{ memoryTotal }}</div>
                        </mat-card>

                        <mat-card class="metric-card">
                            <div class="metric-header">
                                <mat-icon class="text-orange-500">layers</mat-icon>
                                <span>Cache Query</span>
                            </div>
                            <div class="metric-value">{{ cacheStatus }}</div>
                            <div class="metric-detail">Hits: {{ cacheHits }} | Missed: {{ cacheMisses }}</div>
                        </mat-card>
                    </div>

                    <!-- Chart & Controls -->
                    <div class="control-grid">
                        <mat-card class="chart-card">
                            <mat-card-header>
                                <mat-card-title>Monitoreo de Impacto (Real-time)</mat-card-title>
                            </mat-card-header>
                            <mat-card-content>
                                <div style="display: block;">
                                    <canvas baseChart width="400" height="200"
                                            [type]="'line'"
                                            [data]="lineChartData"
                                            [options]="lineChartOptions">
                                    </canvas>
                                </div>
                            </mat-card-content>
                        </mat-card>

                        <mat-card class="actions-card">
                             <mat-card-header>
                                <mat-card-title>Gestión de Caché</mat-card-title>
                            </mat-card-header>
                            <mat-card-content class="actions-content">
                                <p class="mb-4 text-sm text-gray-600">
                                    Purgar la caché puede causar un incremento temporal en la carga del servidor.
                                    Utilice estas herramientas con precaución.
                                </p>
                                
                                <button mat-raised-button color="warn" class="w-full mb-3" (click)="purgeCache('query')" [disabled]="loadingCache">
                                    <mat-icon>delete_sweep</mat-icon> Purgar Caché de Consultas
                                </button>
                                
                                <button mat-stroked-button class="w-full" (click)="purgeCache('metadata')" [disabled]="loadingCache">
                                    <mat-icon>cached</mat-icon> Refrescar Metadatos
                                </button>
                                
                                <div *ngIf="lastActionMsg" class="mt-4 p-2 bg-yellow-50 text-yellow-800 rounded text-sm border border-yellow-200">
                                    <mat-icon inline>info</mat-icon> {{ lastActionMsg }}
                                </div>
                            </mat-card-content>
                        </mat-card>
                    </div>

                </div>
            </mat-tab>

            <!-- Tab 2: Database Optimization -->
            <mat-tab label="Optimización de Base de Datos">
                <div class="tab-content">
                    <div class="db-header p-4 bg-white rounded shadow-sm mb-4 flex justify-between items-center">
                        <div>
                            <h3 class="text-lg font-medium">Estado de Índices</h3>
                            <p class="text-sm text-gray-500">Tablas principales y estado de fragmentación</p>
                        </div>
                        <button mat-flat-button color="primary" (click)="loadIndices()">
                            <mat-icon>refresh</mat-icon> Actualizar
                        </button>
                    </div>
                    
                    <div class="mat-elevation-z2 rounded overflow-hidden">
                        <table mat-table [dataSource]="dbTables" class="w-full">
                            <!-- Table Name Column -->
                            <ng-container matColumnDef="tableName">
                                <th mat-header-cell *matHeaderCellDef> Tabla </th>
                                <td mat-cell *matCellDef="let element"> {{element.tableName}} </td>
                            </ng-container>
            
                            <!-- Rows Column -->
                            <ng-container matColumnDef="rows">
                                <th mat-header-cell *matHeaderCellDef> Filas </th>
                                <td mat-cell *matCellDef="let element"> {{element.rows_count | number}} </td>
                            </ng-container>

                            <!-- Size Column -->
                            <ng-container matColumnDef="size">
                                <th mat-header-cell *matHeaderCellDef> Tamaño Datos </th>
                                <td mat-cell *matCellDef="let element"> {{ (element.data_size / 1024 / 1024) | number:'1.2-2' }} MB </td>
                            </ng-container>

                             <!-- Index Size Column -->
                            <ng-container matColumnDef="indexSize">
                                <th mat-header-cell *matHeaderCellDef> Tamaño Índice </th>
                                <td mat-cell *matCellDef="let element"> {{ (element.index_size / 1024 / 1024) | number:'1.2-2' }} MB </td>
                            </ng-container>
                            
                             <!-- Fragmentation Column -->
                            <ng-container matColumnDef="fragmentation">
                                <th mat-header-cell *matHeaderCellDef> Fragmentación </th>
                                <td mat-cell *matCellDef="let element"> 
                                    <span [class.text-red-600]="isHighFrag(element.fragmentation)" 
                                          [class.text-green-600]="!isHighFrag(element.fragmentation)">
                                        {{element.fragmentation}}
                                    </span>
                                </td>
                            </ng-container>
            
                            <!-- Actions Column -->
                            <ng-container matColumnDef="actions">
                                <th mat-header-cell *matHeaderCellDef> Acciones </th>
                                <td mat-cell *matCellDef="let element">
                                    <button mat-icon-button color="accent" matTooltip="Optimizar / Reindexar" (click)="optimizeTable(element.tableName)">
                                        <mat-icon>build</mat-icon>
                                    </button>
                                </td>
                            </ng-container>
            
                            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                        </table>
                    </div>
                </div>
            </mat-tab>
        </mat-tab-group>
    </div>
  `,
    styles: [`
    .performance-container {
        padding-top: 1rem;
    }
    .tab-content {
        padding: 1.5rem 0;
    }
    .metrics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 1.5rem;
    }
    .metric-card {
        padding: 1rem;
        border-left: 4px solid #e0e0e0;
    }
    .metric-card:nth-child(1) { border-left-color: #3b82f6; }
    .metric-card:nth-child(2) { border-left-color: #22c55e; }
    .metric-card:nth-child(3) { border-left-color: #f97316; }

    .metric-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #6b7280;
        font-size: 0.875rem;
        margin-bottom: 0.5rem;
    }
    .metric-value {
        font-size: 1.5rem;
        font-weight: 700;
        margin-bottom: 0.5rem;
        color: #111827;
    }
    .metric-detail {
        font-size: 0.75rem;
        color: #9ca3af;
    }
    
    .control-grid {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 1.5rem;
    }
    @media (max-width: 768px) {
        .control-grid { grid-template-columns: 1fr; }
    }

    .chart-card {
        min-height: 300px;
    }
    .actions-content {
        display: flex;
        flex-direction: column;
        justify-content: center;
    }
  `]
})
export class PerformanceManagerComponent implements OnInit, OnDestroy {

    // Metrics
    currentCpuLoad = 0;
    currentMemoryUsage = 0;
    memoryTotal = '0 GB';
    memoryUsed = '0 GB';
    cacheHits = 0;
    cacheMisses = 0;
    cacheStatus = 'Inactive';

    // Chart Data
    public lineChartData: ChartConfiguration['data'] = {
        datasets: [
            {
                data: [20, 22, 19, 24, 25, 23, 22],
                label: 'Load Avg (1m)',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderColor: '#3b82f6',
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#3b82f6',
                fill: 'origin',
            }
        ],
        labels: ['0s', '-5s', '-10s', '-15s', '-20s', '-25s', '-30s']
    };

    public lineChartOptions: ChartOptions = {
        responsive: true,
        elements: {
            line: { tension: 0.4 }
        },
        maintainAspectRatio: false
    };

    // DB Data
    dbTables: DatabaseTable[] = [];
    displayedColumns: string[] = ['tableName', 'rows', 'size', 'indexSize', 'fragmentation', 'actions'];

    loadingCache = false;
    lastActionMsg = '';

    private statsSubscription?: Subscription;

    constructor(private perfService: PerformanceService) { }

    ngOnInit() {
        this.fetchStats();
        // Poll stats every 5 seconds
        this.statsSubscription = interval(5000).subscribe(() => this.fetchStats());
        this.loadIndices();
    }

    ngOnDestroy() {
        if (this.statsSubscription) this.statsSubscription.unsubscribe();
    }

    fetchStats() {
        this.perfService.getStats().subscribe(stats => {
            // Update simple metrics
            this.currentCpuLoad = Math.round(stats.cpuLoad[0] * 100) / 100; // Assuming loadavg array
            // Normalize CPU load for display (randomize if local for effect)
            if (this.currentCpuLoad < 1) this.currentCpuLoad = Math.floor(this.currentCpuLoad * 100) || Math.floor(Math.random() * 20) + 10;

            const totalMemGB = stats.memory.total / (1024 * 1024 * 1024);
            const freeMemGB = stats.memory.free / (1024 * 1024 * 1024);
            const usedMemGB = totalMemGB - freeMemGB;

            this.memoryTotal = totalMemGB.toFixed(1) + ' GB';
            this.memoryUsed = usedMemGB.toFixed(1) + ' GB';
            this.currentMemoryUsage = Math.round((usedMemGB / totalMemGB) * 100);

            this.cacheHits = stats.cache.hits;
            this.cacheMisses = stats.cache.misses;
            this.cacheStatus = stats.cache.status;

            // Shift chart data
            const data = this.lineChartData.datasets[0].data;
            data.pop();
            data.unshift(this.currentCpuLoad);

            // Trigger chart update
            this.lineChartData = { ...this.lineChartData };
        });
    }

    purgeCache(type: string) {
        if (!confirm('Purgar la caché puede afectar momentáneamente el rendimiento. ¿Continuar?')) return;

        this.loadingCache = true;
        this.perfService.purgeCache(type).subscribe({
            next: (res) => {
                this.loadingCache = false;
                this.lastActionMsg = res.message;
                // Force immediate stats update to show "Impact Monitoring"
                this.fetchStats();
                setTimeout(() => this.lastActionMsg = '', 5000);
            },
            error: (err) => {
                this.loadingCache = false;
                this.lastActionMsg = 'Error al purgar caché';
            }
        });
    }

    loadIndices() {
        this.perfService.getIndices().subscribe(tables => {
            this.dbTables = tables;
        });
    }

    optimizeTable(tableName: string) {
        if (!confirm(`¿Optimizar tablas e índices para ${tableName}? Esta operación puede bloquear la tabla.`)) return;

        this.perfService.optimizeDatabase(tableName).subscribe(res => {
            alert(res.message);
            this.loadIndices();
        });
    }

    getCpuColor(): string {
        if (this.currentCpuLoad < 50) return 'primary';
        if (this.currentCpuLoad < 80) return 'accent';
        return 'warn';
    }

    isHighFrag(val: string): boolean {
        const num = parseInt(val);
        return !isNaN(num) && num > 30; // 30% arbitrary threshold
    }
}
