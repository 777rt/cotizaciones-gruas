import { Controller, Get } from '@nestjs/common';
import axios from 'axios';
import * as https from 'https';

@Controller('indicadores')
export class IndicadoresController {
    private apiUrl = 'https://mindicador.cl/api';

    @Get()
    async getIndicadores() {
        try {
            // Create an HTTPS agent that ignores self-signed certificates (common in corporate environments)
            const agent = new https.Agent({
                rejectUnauthorized: false
            });

            const axiosConfig = { httpsAgent: agent, timeout: 5000 };

            const [uf, dolar, euro] = await Promise.all([
                axios.get(`${this.apiUrl}/uf`, axiosConfig).then(r => r.data).catch(e => {
                    console.warn('Failed to fetch UF:', e.message);
                    return { serie: [] };
                }),
                axios.get(`${this.apiUrl}/dolar`, axiosConfig).then(r => r.data).catch(e => {
                    console.warn('Failed to fetch Dolar:', e.message);
                    return { serie: [] };
                }),
                axios.get(`${this.apiUrl}/euro`, axiosConfig).then(r => r.data).catch(e => {
                    console.warn('Failed to fetch Euro:', e.message);
                    return { serie: [] };
                })
            ]);

            return {
                uf: (uf.serie || []).slice(0, 30).reverse(),
                dolar: (dolar.serie || []).slice(0, 30).reverse(),
                euro: (euro.serie || []).slice(0, 30).reverse()
            };
        } catch (error) {
            console.error('Critical error fetching indicators:', error);
            // Return empty structure gracefully to avoid frontend 500 crash
            return {
                uf: [],
                dolar: [],
                euro: []
            };
        }
    }
}
