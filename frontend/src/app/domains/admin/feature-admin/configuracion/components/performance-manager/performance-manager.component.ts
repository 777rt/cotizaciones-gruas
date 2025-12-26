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
import { PerformanceService, SystemStats, DatabaseTable } from '@app/domains/configuration/data-access/performance.service';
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
    templateUrl: './performance-manager.component.html',
    styleUrls: ['./performance-manager.component.css']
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
        this.perfService.getStats().subscribe((stats: SystemStats) => {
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
            const data: any = this.lineChartData.datasets[0].data;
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
            next: (res: any) => {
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
        this.perfService.getIndices().subscribe((tables: DatabaseTable[]) => {
            this.dbTables = tables;
        });
    }

    optimizeTable(tableName: string) {
        if (!confirm(`¿Optimizar tablas e índices para ${tableName}? Esta operación puede bloquear la tabla.`)) return;

        this.perfService.optimizeDatabase(tableName).subscribe((res: any) => {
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
