import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import * as https from 'https';

@Injectable()
export class ChatbotService {
    private readonly logger = new Logger(ChatbotService.name);
    private readonly apiKey: string;
    private readonly apiUrl = 'https://api.groq.com/openai/v1/chat/completions';

    constructor() {
        const rawKey = process.env.GROQ_API_KEY || '';
        // Limpiar comillas o espacios que puedan venir del .env
        this.apiKey = rawKey.replace(/['"]/g, '').trim();

        if (!this.apiKey) {
            this.logger.warn('GROQ_API_KEY no encontrada o vacía.');
        } else {
            this.logger.log(`Chatbot inicializado con Key: ${this.apiKey.substring(0, 5)}...`);
        }
    }

    async findResponse(question: string, context?: string) {
        if (!this.apiKey) {
            return {
                text: '⚠️ Configuración incompleta: Falta GROQ_API_KEY en .env backend.',
                fallback: true
            };
        }

        try {
            const httpsAgent = new https.Agent({ rejectUnauthorized: false });

            const systemPrompt = `
Eres "Cortex", experto en Arriendo de Grúas.
Ayudas a comerciales a usar el ERP y cerrar ventas.

CONTEXTO ACTUAL (URL): ${context || 'General'}

REGLAS:
1. Precios en UF.
2. Stock es tiempo real.
3. Margen mínimo 15%.
4. Sé breve.

LÓGICA DE NAVEGACIÓN (IMPORTANTE):
Si el usuario quiere ir a un módulo, añade el JSON de acción.
PERO, SI EL USUARIO YA ESTÁ EN ESE MÓDULO (según el CONTEXTO), NO GENERES EL JSON. En su lugar, explícale qué puede hacer en esa pantalla.

Rutas conocidas:
- Pipeline: /comercial/pipeline
- Cotizador: /comercial/cotizador
- Inventario: /comercial/inventario
- Cotizaciones: /comercial/cotizaciones

Ejemplo: Si está en '/comercial/pipeline' y pregunta "dónde está el pipeline", responde "Ya estás aquí. Tablero de oportunidades." SIN JSON.

Formato JSON (solo si no está allí):
{"action": {"label": "Ir a X", "route": "/ruta/x"}}
            `;

            const response = await axios.post(
                this.apiUrl,
                {
                    model: 'llama-3.3-70b-versatile', // Modelo actualizado Llama 3.3
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: question }
                    ],
                    temperature: 0.1,
                    max_tokens: 350
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    httpsAgent: httpsAgent
                }
            );

            const content = response.data.choices[0]?.message?.content || '';

            let action = undefined;
            const jsonMatch = content.match(/\{"action":\s*\{"label":\s*".*?",\s*"route":\s*".*?"\}\}/);
            let finalText = content;

            if (jsonMatch) {
                try {
                    const parsed = JSON.parse(jsonMatch[0]);
                    action = parsed.action;
                    finalText = content.replace(jsonMatch[0], '').trim();
                } catch (e) { }
            }

            return {
                text: finalText,
                action: action
            };

        } catch (error) {
            this.logger.error('Error Groq:', error.response?.data || error.message);
            // Si es error 401, es la Key. Si es 400, es el request.
            const status = error.response?.status;
            let msg = error.message;
            if (status === 401) msg = 'API Key inválida';
            if (status === 400) msg = 'Petición mal formada (Revisa logs)';

            return {
                text: `Error conectando con IA (${msg}).`,
                fallback: true
            };
        }
    }
}
