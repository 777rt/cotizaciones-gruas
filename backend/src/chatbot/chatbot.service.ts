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
        // 1. Si no hay API Key, usar Mock inmediatamente
        if (!this.apiKey) {
            this.logger.warn('Sin API Key. Usando modo Offline.');
            return this.getMockResponse(question, context);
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
                    model: 'llama-3.3-70b-versatile',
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
            this.logger.error(`Error Groq: ${error.message} - Fallback a Mock.`);
            // En caso de error de API (401, 500), usar Mock
            return this.getMockResponse(question, context);
        }
    }

    private getMockResponse(question: string, context: string = ''): { text: string; action?: any } {
        const q = question.toLowerCase();

        // 1. Navegación
        if (q.includes('pipeline') || q.includes('oportunidad')) {
            if (context.includes('pipeline')) return { text: 'Ya estás en el Pipeline. Aquí gestionas tus oportunidades.' };
            return {
                text: 'El Pipeline te permite gestionar tus oportunidades de venta.',
                action: { label: 'Ir al Pipeline', route: '/comercial/pipeline' }
            };
        }

        if (q.includes('cotiza') || q.includes('precio')) {
            if (context.includes('cotizador')) return { text: 'Estás en el Cotizador. Selecciona un cliente y equipos para empezar.' };
            return {
                text: 'Para ver precios o crear una cotización, usa el Cotizador CPQ.',
                action: { label: 'Ir al Cotizador', route: '/comercial/cotizador' }
            };
        }

        if (q.includes('inventario') || q.includes('disponible') || q.includes('stock')) {
            if (context.includes('inventario')) return { text: 'Estás viendo el Inventario en tiempo real. Usa los filtros para buscar.' };
            return {
                text: 'Puedes revisar la disponibilidad en el módulo de Inventario.',
                action: { label: 'Ver Inventario', route: '/comercial/inventario' }
            };
        }

        // 2. Saludos
        if (q.includes('hola') || q.includes('buenos dias')) {
            return { text: '¡Hola! Soy Cortex (Modo Offline). ¿En qué puedo ayudarte hoy?' };
        }

        // 3. Fallback General
        return {
            text: 'Modo Offline: No tengo conexión a mi cerebro principal (API Key inválida), pero puedo ayudarte a navegar. Intenta decir "Ir al Pipeline" o "Cotizar".'
        };
    }
}
