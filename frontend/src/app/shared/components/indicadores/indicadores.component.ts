import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EconomicosService, IndicadoresData } from '../../services/economicos.service';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, ChartType, Chart, registerables } from 'chart.js';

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
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    usePointStyle: true,
                    font: { family: 'Inter', size: 12 }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleFont: { family: 'Inter', size: 13 },
                bodyFont: { family: 'Inter', size: 12 },
                padding: 10,
                cornerRadius: 8,
                displayColors: true
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { family: 'Inter', size: 11 } }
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

    constructor(private economicosService: EconomicosService) { }

    currentValues: { uf: number; dollar: number; euro: number; ufDate: string } | null = null;

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        this.isLoading = true;
        this.error = null;

        this.economicosService.getIndicadores().subscribe({
            next: (data) => {
                this.processData(data);
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error fetching indicators:', err);
                this.error = 'No se pudieron cargar los datos. Verifique su conexión.';
                this.isLoading = false;
            }
        });
    }

    private processData(data: IndicadoresData): void {
        if (!data.uf || data.uf.length === 0) {
            this.error = 'Datos no disponibles';
            return;
        }

        // Calculate latest values for the Scorecards
        const lastUf = data.uf[data.uf.length - 1];
        const lastDollar = data.dolar[data.dolar.length - 1];
        const lastEuro = data.euro[data.euro.length - 1];

        this.currentValues = {
            uf: lastUf?.valor || 0,
            dollar: lastDollar?.valor || 0,
            euro: lastEuro?.valor || 0,
            ufDate: lastUf?.fecha || new Date().toISOString()
        };

        const labels = data.uf.map(item => {
            const date = new Date(item.fecha);
            return `${date.getDate()}/${date.getMonth() + 1}`;
        });

        this.chartData = {
            labels: labels,
            datasets: [
                {
                    data: data.dolar.map(i => i.valor),
                    label: 'Dólar (USD)',
                    borderColor: '#10b981', // Emerald 500
                    backgroundColor: 'rgba(16, 185, 129, 0.05)',
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#ffffff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#10b981',
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y'
                },
                {
                    data: data.euro.map(i => i.valor),
                    label: 'Euro (EUR)',
                    borderColor: '#6366f1', // Indigo 500
                    backgroundColor: 'rgba(99, 102, 241, 0.05)',
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#ffffff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#6366f1',
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y'
                },
                {
                    data: data.uf.map(i => i.valor),
                    label: 'UF',
                    borderColor: '#3b82f6', // Blue 500
                    backgroundColor: 'rgba(59, 130, 246, 0.05)',
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#ffffff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#3b82f6',
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        };
    }
}
