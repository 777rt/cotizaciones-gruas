import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as https from 'https';

@Injectable()
export class GeocodingService {
    private axiosInstance;
    private lastRequestTime = 0;
    private readonly MIN_REQUEST_INTERVAL = 500; // 500ms entre peticiones

    constructor() {
        this.axiosInstance = axios.create({
            timeout: 10000,
            // Ignorar errores de certificado SSL (para desarrollo)
            httpsAgent: new https.Agent({
                rejectUnauthorized: false
            }),
            headers: {
                'Accept': 'application/json',
                'Accept-Language': 'es-CL,es;q=0.9'
            }
        });
    }

    async searchAddress(query: string) {
        try {
            // Rate limiting básico
            const now = Date.now();
            const timeSinceLastRequest = now - this.lastRequestTime;
            if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
                const waitTime = this.MIN_REQUEST_INTERVAL - timeSinceLastRequest;
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }

            console.log(`GeocodingService: Searching for "${query}"`);

            // Intentar primero con Photon (sin rate limits estrictos)
            try {
                const photonResults = await this.searchWithPhoton(query);
                if (photonResults.length > 0) {
                    this.lastRequestTime = Date.now();
                    console.log(`GeocodingService (Photon): Found ${photonResults.length} results`);
                    return photonResults;
                }
            } catch (photonError) {
                console.warn('Photon API failed, trying alternative...', photonError.message);
            }

            // Fallback: Intentar con Nominatim
            try {
                const nominatimResults = await this.searchWithNominatim(query);
                this.lastRequestTime = Date.now();
                console.log(`GeocodingService (Nominatim): Found ${nominatimResults.length} results`);
                return nominatimResults;
            } catch (nominatimError) {
                console.error('Nominatim also failed:', nominatimError.message);
            }

            // Si ambos fallan, devolver array vacío
            return [];
        } catch (error) {
            console.error('GeocodingService Error:', error.message);
            return [];
        }
    }

    /**
     * Photon API - Geocoding gratuito sin rate limits estrictos
     * Usa datos de OpenStreetMap, mantenido por Komoot
     */
    private async searchWithPhoton(query: string) {
        const response = await this.axiosInstance.get('https://photon.komoot.io/api/', {
            params: {
                q: query,
                limit: 5,
                // Filtrar por Chile (bbox aproximado)
                lat: -33.4489, // Santiago centro
                lon: -70.6693,
                // Preferir resultados en Chile
                lang: 'es'
            }
        });

        // Transformar respuesta de Photon al formato compatible
        if (response.data.features && Array.isArray(response.data.features)) {
            return response.data.features.map((feature: any) => {
                const props = feature.properties;
                const coords = feature.geometry.coordinates; // [lon, lat]

                // Construir display_name similar a Nominatim
                const parts = [
                    props.name,
                    props.street,
                    props.city || props.county,
                    props.state,
                    props.country
                ].filter(Boolean);

                return {
                    display_name: parts.join(', '),
                    lat: coords[1].toString(),
                    lon: coords[0].toString()
                };
            });
        }

        return [];
    }

    /**
     * Nominatim API - Fallback
     */
    private async searchWithNominatim(query: string) {
        const response = await this.axiosInstance.get('https://nominatim.openstreetmap.org/search', {
            params: {
                q: query,
                format: 'json',
                limit: 5,
                countrycodes: 'cl',
                addressdetails: 1,
                'accept-language': 'es'
            },
            headers: {
                'User-Agent': 'CotizacionesGruasApp/1.0 (contacto@gruastorres.cl)',
                'Referer': 'http://localhost:4200'
            }
        });

        return response.data || [];
    }
}
