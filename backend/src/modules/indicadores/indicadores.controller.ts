import { Controller, Get } from '@nestjs/common';
import axios from 'axios';
import * as https from 'https';

@Controller('indicadores')
export class IndicadoresController {
    private apiUrl = 'https://mindicador.cl/api';
    private cache: { data: any; timestamp: number } | null = null;
    private cacheTTL = 5 * 60 * 1000; // 5 minutes cache

    @Get()
    async getIndicadores() {
        console.log('GET /indicadores call received. Fetching external API...');

        // Check cache first
        if (this.cache && Date.now() - this.cache.timestamp < this.cacheTTL) {
            console.log('Returning cached data.');
            return this.cache.data;
        }

        const timeoutMs = 10000; // 10 seconds timeout

        try {
            const agent = new https.Agent({ rejectUnauthorized: false });
            const axiosConfig = { httpsAgent: agent, timeout: timeoutMs };

            const fetchMetric = async (metric: string) => {
                try {
                    console.log(`Fetching ${metric}...`);
                    const res = await axios.get(`${this.apiUrl}/${metric}`, axiosConfig);
                    console.log(`Fetched ${metric} successfully.`);
                    return res.data;
                } catch (e) {
                    console.warn(`Failed to fetch ${metric}: ${e.message}`);
                    return null;
                }
            };

            const [uf, dolar, euro] = await Promise.all([
                fetchMetric('uf'),
                fetchMetric('dolar'),
                fetchMetric('euro')
            ]);

            // Fallback generation
            const generateFallback = (val: number) => {
                // Generate 30 days of flat data to simulate a line
                const data = [];
                const today = new Date();
                for (let i = 0; i < 30; i++) {
                    const d = new Date(today);
                    d.setDate(d.getDate() - i);
                    data.push({ fecha: d.toISOString(), valor: val });
                }
                return data; // already reversed in date logic (descending), but we slice/reverse below
            };

            const fallbackUF = generateFallback(38500);
            const fallbackDolar = generateFallback(980);
            const fallbackEuro = generateFallback(1050);

            const result = {
                uf: (uf?.serie || fallbackUF).slice(0, 30).reverse(),
                dolar: (dolar?.serie || fallbackDolar).slice(0, 30).reverse(),
                euro: (euro?.serie || fallbackEuro).slice(0, 30).reverse()
            };

            // Store in cache
            this.cache = {
                data: result,
                timestamp: Date.now()
            };

            console.log('Returning indicators data (real or fallback).');
            return result;

        } catch (error) {
            console.error('Critical error in getIndicadores:', error);
            // Fallback emergency return
            const generateFallback = (val: number) => {
                const data = [];
                const today = new Date();
                for (let i = 0; i < 2; i++) {
                    const d = new Date(today);
                    d.setDate(d.getDate() - i);
                    data.push({ fecha: d.toISOString(), valor: val });
                }
                return data;
            };
            return {
                uf: generateFallback(38500),
                dolar: generateFallback(980),
                euro: generateFallback(1050)
            };
        }
    }
}
