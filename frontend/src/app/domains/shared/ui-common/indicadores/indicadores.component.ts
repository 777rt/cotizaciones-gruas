import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EconomicosService, IndicadoresData } from '@app/shared/data-access/economicos.service';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
    selector: 'app-indicadores',
    standalone: true,
    imports: [CommonModule, NgChartsModule],
    templateUrl: './indicadores.component.html',
    styleUrls: ['./indicadores.component.css']
})
export class IndicadoresComponent implements OnInit {
    isLoading = false;
    error: string | null = null;

    public chartData: ChartConfiguration<'line'>['data'] | null = null;

    public chartOptions: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        spanGaps: true, // Permitir saltar huecos de datos null
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    usePointStyle: true,
                    font: { family: 'Inter', size: 12, weight: 'bold' },
                    color: '#64748b' // Slate 500
                }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleFont: { family: 'Inter', size: 13, weight: 'bold' },
                bodyFont: { family: 'Inter', size: 12 },
                padding: 12,
                cornerRadius: 8,
                displayColors: true,
                boxPadding: 4
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: {
                    font: { family: 'Inter', size: 11 },
                    color: '#94a3b8' // Slate 400
                }
            },
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                title: { display: true, text: 'Divisas (CLP)' },
                grid: { color: 'rgba(0, 0, 0, 0.05)' }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                title: { display: true, text: 'UF (CLP)' },
                grid: { drawOnChartArea: false }
            }
        }
    };

    constructor(
        private economicosService: EconomicosService,
        private cdr: ChangeDetectorRef
    ) { }

    currentValues: {
        uf: { value: number; change: number; trend: 'up' | 'down' | 'neutral'; sparkline: string; date: string };
        dollar: { value: number; change: number; trend: 'up' | 'down' | 'neutral'; sparkline: string; };
        euro: { value: number; change: number; trend: 'up' | 'down' | 'neutral'; sparkline: string; };
    } | null = null;

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        console.log('IndicadoresComponent: Loading data...');
        this.isLoading = true;
        this.error = null;

        // Safety timeout to prevent infinite loading
        const safetyTimeout = setTimeout(() => {
            if (this.isLoading) {
                console.warn('IndicadoresComponent: Safety timeout reached. Forcing stop.');
                this.isLoading = false;
                this.error = 'Tiempo de espera agotado.';
                this.cdr.detectChanges();
            }
        }, 8000);

        this.economicosService.getIndicadores().subscribe({
            next: (data) => {
                clearTimeout(safetyTimeout);
                console.log('IndicadoresComponent: Data received', data);
                try {
                    this.processData(data);
                } catch (e) {
                    console.error('Error processing indicators data:', e);
                    this.error = 'Error procesando datos visuales.';
                } finally {
                    this.isLoading = false;
                    this.cdr.detectChanges();
                }
            },
            error: (err: any) => {
                clearTimeout(safetyTimeout);
                console.error('Error fetching indicators:', err);
                this.error = 'No se pudieron cargar los datos. Verifique su conexión.';
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    private processData(data: IndicadoresData): void {
        if (!data || !data.uf || data.uf.length === 0) {
            this.error = 'Datos no disponibles o estructura inválida';
            this.cdr.detectChanges();
            return;
        }

        // Helper to process each indicator
        const processIndicator = (series: any[]) => {
            const current = series[series.length - 1]?.valor || 0;
            const previous = series[series.length - 2]?.valor || current;
            const change = ((current - previous) / previous) * 100;
            // Generate sparkline from last 10 days
            const last10 = series.slice(-10).map(i => i.valor);
            const sparkline = this.generateSparkline(last10);

            return {
                value: current,
                change: change,
                trend: change >= 0 ? 'up' as const : 'down' as const,
                sparkline: sparkline,
                date: series[series.length - 1]?.fecha
            };
        };

        const ufData = processIndicator(data.uf);
        const dollarData = processIndicator(data.dolar);
        const euroData = processIndicator(data.euro);

        this.currentValues = {
            uf: { ...ufData },
            dollar: {
                ...dollarData
            },
            euro: {
                ...euroData
            }
        };

        // 1. Obtener todas las fechas únicas y ordenarlas
        const allDates = new Set<string>();
        [data.uf, data.dolar, data.euro].forEach(dataset => {
            dataset?.forEach(item => {
                if (item.fecha) allDates.add(item.fecha.split('T')[0]); // Asegurar formato YYYY-MM-DD
            });
        });

        const sortedDates = Array.from(allDates).sort();

        // 2. Crear mapas de búsqueda para acceso rápido
        // Las fechas de la API pueden venir con hora, normalizamos a YYYY-MM-DD
        const createMap = (dataset: any[]) => {
            const map = new Map<string, number>();
            dataset?.forEach(item => {
                const dateKey = item.fecha.toString().split('T')[0];
                map.set(dateKey, item.valor);
            });
            return map;
        };

        const ufMap = createMap(data.uf);
        const dolarMap = createMap(data.dolar);
        const euroMap = createMap(data.euro);

        // 3. Alinear datos a las fechas maestras
        // Usamos null si no hay dato para que spanGaps lo maneje (o interpolación)
        const alignedUf = sortedDates.map(date => ufMap.get(date) || null);
        const alignedDolar = sortedDates.map(date => dolarMap.get(date) || null);
        const alignedEuro = sortedDates.map(date => euroMap.get(date) || null);

        // 4. Generar labels para el gráfico
        const labels = sortedDates.map(dateStr => {
            const [year, month, day] = dateStr.split('-');
            return `${day}/${month}`;
        });

        // 5. Configurar datos del gráfico
        this.chartData = {
            labels: labels,
            datasets: [
                {
                    data: alignedDolar,
                    label: 'Dólar (USD)',
                    borderColor: '#10b981', // Emerald 500
                    backgroundColor: 'rgba(16, 185, 129, 0.05)',
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#ffffff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#10b981',
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y',
                    spanGaps: true
                },
                {
                    data: alignedEuro,
                    label: 'Euro (EUR)',
                    borderColor: '#6366f1', // Indigo 500
                    backgroundColor: 'rgba(99, 102, 241, 0.05)',
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#ffffff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#6366f1',
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y',
                    spanGaps: true
                },
                {
                    data: alignedUf,
                    label: 'UF',
                    borderColor: '#3b82f6', // Blue 500
                    backgroundColor: 'rgba(59, 130, 246, 0.05)',
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#ffffff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#3b82f6',
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1',
                    spanGaps: true
                }
            ]
        };
    }

    private generateSparkline(data: number[]): string {
        if (!data || data.length === 0) return '';

        const width = 100;
        const height = 30;
        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1;

        // Create path points
        const points = data.map((val, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((val - min) / range) * height;
            return `${x},${y}`;
        });

        return `M ${points.join(' L ')}`;
    }
}
