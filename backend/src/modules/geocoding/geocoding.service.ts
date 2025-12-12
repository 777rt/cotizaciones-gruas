import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as https from 'https';

@Injectable()
export class GeocodingService {
    private axiosInstance;

    constructor() {
        // Crear instancia de axios con agente HTTPS que ignora errores de certificado
        this.axiosInstance = axios.create({
            httpsAgent: new https.Agent({
                rejectUnauthorized: false
            }),
            headers: {
                'User-Agent': 'CotizacionesGruasApp/1.0 (dev@example.com)',
                'Accept-Language': 'es-CL'
            }
        });
    }

    async searchAddress(query: string) {
        try {
            console.log(`GeocodingService: Searching for "${query}"`);
            const response = await this.axiosInstance.get('https://nominatim.openstreetmap.org/search', {
                params: {
                    q: query,
                    format: 'json',
                    limit: 5,
                    countrycodes: 'cl',
                    addressdetails: 1
                }
            });
            console.log(`GeocodingService: Found ${response.data.length} results`);
            return response.data;
        } catch (error) {
            console.error('GeocodingService Error:', error.message);
            // Si hay error, devolver array vacío para no romper el frontend
            return [];
        }
    }
}
